import asyncio
import base64
import os
import time
from collections import Counter, defaultdict, deque

import cv2
import numpy as np
import socketio
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from ultralytics import YOLOWorld

from rag.chatbot import RecyclingAssistant
from src.location import location_prompt, normalize_location

load_dotenv()
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")

# ======================================
# 🌐 GLOBAL SERVER INFRASTRUCTURE
# ======================================
fastapi_app = FastAPI(title="Smart Waste AI High-Speed Backend")

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")
combined_app = socketio.ASGIApp(sio, fastapi_app)

fastapi_app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CURRENT_PROCESSING = {}
LAST_STABLE_ITEM = {}
FRAME_HISTORY = defaultdict(lambda: deque(maxlen=6))
RAG_COOLDOWN_UNTIL = defaultdict(float)
LOCATION_CONTEXT = defaultdict(
    lambda: {"state_code": None, "state_name": "Deutschland", "municipality": None}
)
LANGUAGE_CONTEXT = defaultdict(lambda: "en")
SUPPORTED_LANGUAGES = {
    "de", "en", "tr", "ar", "fr", "es", "it", "nl", "pl", "pt", "ru", "zh", "ja"
}
LANGUAGE_NAMES = {
    "de": "German", "en": "English", "tr": "Turkish", "ar": "Arabic",
    "fr": "French", "es": "Spanish", "it": "Italian", "nl": "Dutch",
    "pl": "Polish", "pt": "Portuguese", "ru": "Russian", "zh": "Chinese",
    "ja": "Japanese",
}


def normalize_language(language):
    language_code = str(language or "").strip().lower()
    return language_code if language_code in SUPPORTED_LANGUAGES else "en"


def camera_language_prompt(language):
    return (
        f"Write the entire response in {LANGUAGE_NAMES[language]} ({language}), "
        "the language selected by the user. "
        "Do not switch languages."
    )


# ======================================
# 🔮 OPEN-VOCABULARY VISION (MATCHES detector.py)
# ======================================
class WasteVision:
    def __init__(self):
        print("🔮 Initializing High-Speed YOLO-World Engine...")
        # Open-vocabulary, same spirit as detector.py
        self.model = YOLOWorld("yolov8s-worldv2.pt")
        print("✅ YOLO-World running with its full open-vocabulary brain.")


vision = WasteVision()
assistant = RecyclingAssistant()
stateless_llm = ChatGroq(model_name=GROQ_MODEL, temperature=0.1)


# ======================================
# 🇩🇪 GERMAN RECYCLING ROUTER (returns bare color keys)
# ======================================
def map_label_to_bin(label: str) -> str:
    label = label.lower().strip()

    label = label.replace("cellphone", "cell phone")
    label = label.replace("hand bag", "handbag")

    # 1) Heavy textile / luggage → Black
    if any(
        x in label
        for x in [
            "laptop bag",
            "handbag",
            "suitcase",
            "backpack",
            "purse",
            "wallet",
            "clothing",
            "shoe",
            "boot",
            "jacket",
        ]
    ):
        return "Black"

    # 2) Books and notebooks → Blue
    if "book" in label or "notebook" in label or "magazine" in label:
        return "Blue"

    # 3) Glass objects (bottles, jars, vases)
    if any(
        x in label
        for x in [
            "glass bottle",
            "glass jar",
            "flower vase",
            "glass cup",
            "glassware",
            "wine glass",
            "beer glass",
            "eyeglasses",
        ]
    ):
        # visually: no glass bin, so map to Black
        return "Black"

    # 4) Cardboard & paper (including boxes) → Blue
    if any(
        x in label
        for x in [
            "cardboard",
            "paper",
            "box",
            "carton",
            "envelope",
            "paper bag",
            "sheet of paper",
        ]
    ):
        return "Blue"

    # 5) Ambiguous "bottle" handling → Yellow
    if "bottle" in label:
        return "Yellow"

    # 6) Light packaging & plastics → Yellow
    if any(
        x in label
        for x in ["plastic", "aluminum", "soda", "can", "bag", "wrapper", "foil"]
    ):
        return "Yellow"

    # 7) Organics → Brown
    if any(
        x in label
        for x in [
            "apple",
            "banana",
            "orange",
            "lemon",
            "fruit",
            "tomato",
            "food",
            "leftovers",
        ]
    ):
        return "Brown"

    # 8) Electronics / small stuff → Black
    if any(
        x in label
        for x in [
            "cell phone",
            "smartphone",
            "phone",
            "laptop",
            "tablet",
            "earbuds",
            "headphones",
            "battery",
            "remote",
            "camera",
            "mouse",
            "keyboard",
            "printer",
            "monitor",
            "tv",
            "speaker",
            "pencil",
            "scissors",
            "pen",
            "knife",
            "fork",
            "spoon",
        ]
    ):
        return "Black"

    # Default → Black
    return "Black"


# ======================================
# 🔌 CONNECTION LIFECYCLE
# ======================================
@sio.event
async def connect(sid, environ):
    print(f"✅ Dashboard Connected: {sid}")
    CURRENT_PROCESSING[sid] = False
    LAST_STABLE_ITEM[sid] = None
    RAG_COOLDOWN_UNTIL[sid] = 0.0
    LOCATION_CONTEXT[sid] = normalize_location(None)
    LANGUAGE_CONTEXT[sid] = "en"


@sio.event
async def disconnect(sid):
    if sid in CURRENT_PROCESSING:
        del CURRENT_PROCESSING[sid]
    if sid in LAST_STABLE_ITEM:
        del LAST_STABLE_ITEM[sid]
    if sid in FRAME_HISTORY:
        del FRAME_HISTORY[sid]
    if sid in RAG_COOLDOWN_UNTIL:
        del RAG_COOLDOWN_UNTIL[sid]
    if sid in LOCATION_CONTEXT:
        del LOCATION_CONTEXT[sid]
    if sid in LANGUAGE_CONTEXT:
        del LANGUAGE_CONTEXT[sid]
    print(f"❌ Dashboard Disconnected: {sid}")


@sio.on("reset_scan")
async def handle_reset_scan(sid):
    LAST_STABLE_ITEM[sid] = None
    CURRENT_PROCESSING[sid] = False
    RAG_COOLDOWN_UNTIL[sid] = 0.0
    LOCATION_CONTEXT[sid] = normalize_location(None)
    LANGUAGE_CONTEXT[sid] = "en"
    if sid in assistant.memory:
        assistant.memory[sid].clear()
    if sid in FRAME_HISTORY:
        FRAME_HISTORY[sid].clear()
    print("🔄 Scan line reset. Ready for next object!")


# ======================================
# 📷 CAMERA SCAN FRAME INFERENCE ENGINE
# ======================================
@sio.on("frame")
async def handle_browser_frame(sid, data):
    if isinstance(data, tuple):
        data = data[0] if len(data) > 0 else None
    if not isinstance(data, dict):
        return

    image_data_url = data.get("image")
    if not image_data_url or "," not in image_data_url:
        return

    LOCATION_CONTEXT[sid] = normalize_location(data.get("location"))
    LANGUAGE_CONTEXT[sid] = normalize_language(data.get("language"))

    try:
        header, encoded = image_data_url.split(",", 1)
        image_bytes = base64.b64decode(encoded)
        np_array = np.frombuffer(image_bytes, dtype=np.uint8)

        frame_img = cv2.imdecode(np_array, cv2.IMREAD_COLOR)
        if frame_img is None:
            return

        # 1. YOLO-World detection: open vocabulary, like detector.py
        results = vision.model(frame_img, conf=0.5, verbose=False)

        primary_label = None
        primary_box = None
        primary_conf = 0.0

        for r in results:
            for box in r.boxes:
                label_idx = int(box.cls[0])
                detected_name = vision.model.names[label_idx]
                conf = float(box.conf[0])
                x1, y1, x2, y2 = map(int, box.xyxy[0])

                # Ignore obvious background clutter
                if detected_name in [
                    "person",
                    "chair",
                    "table",
                    "desk",
                    "room",
                    "wall",
                ]:
                    continue

                cv2.rectangle(frame_img, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(
                    frame_img,
                    detected_name,
                    (x1, y1 - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.5,
                    (0, 255, 0),
                    2,
                )

                if conf > primary_conf:
                    primary_conf = conf
                    primary_label = detected_name
                    primary_box = [x1, y1, x2, y2]

        # 2. Send annotated frame back to browser
        _, buffer = cv2.imencode(".jpg", frame_img)
        encoded_frame = base64.b64encode(buffer).decode("utf-8")
        await sio.emit(
            "processed_frame",
            {"image": f"data:image/jpeg;base64,{encoded_frame}"},
            to=sid,
        )

        # 3. RAG triggering with temporal smoothing
        if CURRENT_PROCESSING.get(sid, False):
            return

        if time.time() < RAG_COOLDOWN_UNTIL.get(sid, 0.0):
            return

        if not primary_label:
            FRAME_HISTORY[sid].append(None)
            return

        FRAME_HISTORY[sid].append(primary_label)
        counter = Counter(FRAME_HISTORY[sid])
        most_common_label, count = counter.most_common(1)[0]

        # FASTER: require 3 of last 6 instead of 4 of 6
        if count < 3 or most_common_label is None:
            return

        if LAST_STABLE_ITEM.get(sid) == most_common_label:
            return

        CURRENT_PROCESSING[sid] = True
        location = LOCATION_CONTEXT[sid]
        bin_label = None if location["state_code"] else map_label_to_bin(most_common_label)
        print(
            f"🎯 Instant High-Speed Detection: '{most_common_label}' -> Running RAG... (bin={bin_label})"
        )

        query_string = (
            f"Provide direct recycling instructions for a '{most_common_label}' inside Germany.\n"
            f"{location_prompt(LOCATION_CONTEXT[sid])}\n"
            f"CRITICAL GLASS RULE: If the item is a glass bottle or glass jar, explicitly emphasize that "
            f"glass packages NEVER belong in household bins (not Yellow, not Black). They must be taken "
            f"to neighborhood street glass igloos (Altglascontainer) and sorted by color: Clear, Green, or Brown.\n"
            f"CRITICAL PLASTIC RULE: If it is a plastic water bottle, remind the user to check for the DPG Pfand "
            f"logo to claim a 25-cent refund at a supermarket reverse vending machine; otherwise, it goes into the Yellow Bin.\n"
            f"CRITICAL RULE: {camera_language_prompt(LANGUAGE_CONTEXT[sid])}"
        )

        async def run_rag_task():
            try:
                loop = asyncio.get_event_loop()
                answer = await loop.run_in_executor(
                    None,
                    assistant.ask,
                    sid,
                    most_common_label,
                    query_string,
                    location,
                    LANGUAGE_NAMES[LANGUAGE_CONTEXT[sid]],
                )

                await sio.emit(
                    "new_advice",
                    {
                        "item": most_common_label,
                        "bin": bin_label,
                        "confidence": primary_conf,
                        "bbox": primary_box,
                        "response": str(answer),
                        "model_source": "YOLO-World Open-Vocabulary Core",
                        "location": location,
                    },
                    to=sid,
                )

                LAST_STABLE_ITEM[sid] = most_common_label
                RAG_COOLDOWN_UNTIL[sid] = time.time() + 4.0

            except Exception as ex:
                print(f"⚠ RAG Background Task Exception: {ex}")
            finally:
                CURRENT_PROCESSING[sid] = False

        asyncio.create_task(run_rag_task())

    except Exception as e:
        print(f"⚠️ Top level frame handling error: {e}")


# ======================================
# 💬 CHATBOX INTERFACE (RAG-ALIGNED WITH DETECTION)
# ======================================
@sio.on("chat_message")
async def handle_manual_chat(sid, data):
    if isinstance(data, tuple):
        data = data[0] if len(data) > 0 else None
    if not isinstance(data, dict):
        return

    question = data.get("question", "").strip()
    ui_lang = (data.get("language") or "").strip().lower()
    location = normalize_location(data.get("location"))
    if not question:
        return

    try:
        print(f"📡 Voice/Chat RAG Request: '{question}' (ui_lang={ui_lang or 'none'})")

        # For simple voice Q&A, we usually don't want long multi-turn memory;
        # clear any old memory so each answer is fresh and not influenced by past questions.
        if sid in assistant.memory:
            assistant.memory[sid].clear()

        # Ask the same RAG engine you use for object detection.
        # We pass the question both as the "waste_type" hint and as part of the query.
        # RAG's own instructions handle language detection and recycling rules.
        rag_query = (
            "Answer concisely (max 3 sentences).\n"
            "Focus only on the waste / recycling question asked.\n"
            "Do not invent other items or unrelated examples.\n\n"
            f"{location_prompt(location)}\n\n"
            f"{question}"
        )

        loop = asyncio.get_event_loop()
        answer = await loop.run_in_executor(
            None,
            assistant.ask,
            sid,  # session id for memory
            question,  # waste_type context (used to guide retrieval)
            rag_query,  # user_query content
            location,
        )

        await sio.emit(
            "chat_response",
            {"answer": str(answer), "location": location},
            to=sid,
        )
        print("🚀 RAG-aligned voice/chat response returned to frontend.")
    except Exception as e:
        print(f"❌ Chat routing exception: {e}")
        await sio.emit(
            "chat_response",
            {"answer": "Error processing language context request."},
            to=sid,
        )


# ======================================
# RUN BACKEND SERVER
# ======================================
if __name__ == "__main__":
    print("🚀 Launching consolidated backend pipeline on Port 8001...")
    uvicorn.run(combined_app, host="0.0.0.0", port=8001, log_level="info")
