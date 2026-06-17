# Technical Documentation: Smart Waste Vision & RAG Integration

This document covers the Phase 2 milestone of the Smart Waste System: the integration of a real-time computer vision layer with the existing Retrieval-Augmented Generation (RAG) backend.

---

## 1. Vision Engine Overview
The vision layer serves as the primary autonomous trigger for the system. It replaces manual text input with a live video feed that identifies waste items and programmatically queries the knowledge base for disposal instructions.

[Image of YOLO object detection architecture]

### A. Key Components:
* **Detector:** `YOLOv8n` (You Only Look Once, Nano version). A lightweight, high-speed neural network optimized for real-time edge processing.
* **Image Processing:** `OpenCV` (Open Source Computer Vision Library). Handles webcam stream management and visual overlays.
* **Model Provider:** Ultralytics.

---

## 2. The "Sensor-to-Action" Workflow
The system follows a synchronized pipeline to ensure accuracy and prevent API bottlenecks:

1.  **Frame Capture:** The webcam captures a live frame.
2.  **Object Detection:** YOLOv8n scans the frame for 80 pre-defined classes (e.g., bottle, cup, paper).
3.  **Thresholding:** Detections are ignored unless they exceed a **50% confidence score**.
4.  **Spatial Overlay:** A bounding box and label are rendered on the UI for user verification.
5.  **Autonomous Query:** Once an object is stabilized, its label is passed as the `waste_type` to the `RecyclingAssistant.ask()` method.

---

## 3. Implementation Logic: The Cooldown Mechanism
To ensure the system is both performant and cost-effective, a **Temporal Cooldown** was implemented:
* **Logic:** The system records the timestamp of the last AI query.
* **Buffer:** New queries are suppressed for **5 seconds** after a successful detection.
* **Purpose:** Prevents redundant API calls for the same object in consecutive video frames and allows the user time to read the AI advice.

---

## 4. Technical Stack Update
With the addition of the vision layer, the technical stack now includes:

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Visual Sensing** | OpenCV | Camera stream & UI overlays |
| **Object Recognition** | YOLOv8n (PyTorch) | Identifying waste types |
| **Reasoning Engine** | Llama 3.3 (Groq) | Generating recycling advice |
| **Knowledge Store** | FAISS + LangChain | Retrieving local German rules |

---

## 5. Known Challenges & Solutions
* **Problem:** YOLO detects non-waste items (e.g., "person", "chair").
* **Solution:** Class Filtering. Future iterations will restrict triggers to a "Waste Allowlist" (bottle, can, cup, box, etc.).
* **Problem:** Fluctuating lighting affects detection.
* **Solution:** Implemented a confidence threshold of `0.5` to reduce "flickering" detections.

---

## 6. Next Phase: Web Interface
The current architecture relies on a local OpenCV window. The next stage involves migrating this vision feed into a **Streamlit** or **Flask** web application to provide a more user-friendly interface.

---
# Technical Documentation: Communication Layer - WebSocket Integration

## 1. Decision: WebSocket vs. REST
For Phase 3 of the Smart Waste System, we have opted for **WebSockets** over traditional RESTful polling for real-time data transmission between the Python backend and the React frontend.

## 2. Technical Logic
* **Bidirectional Stream:** Unlike HTTP (Request-Response), WebSockets allow the server to push data to the client without a prompt.
* **Backend Authority:** The Python backend maintains control of the OpenCV/YOLO vision loop. When a "Waste Item" is detected and the RAG logic is triggered, the result is emitted as a JSON event.
* **Frontend Reaction:** The React app listens for the `detection_event`. Upon receipt, it updates the state, triggering a re-render of the "Advice Panel" with smooth CSS transitions.

## 3. Communication Flow
1. **Python (Server):** Detects "Bottle" via YOLO -> Retrieves RAG data -> `emit("new_advice", data)`
2. **React (Client):** `socket.on("new_advice")` -> Update State -> Display Advice

## 4. Hardware Efficiency
This model reduces the CPU load on the browser, as the browser no longer needs to process frames or manage high-frequency HTTP requests. All heavy lifting remains in the Python environment.