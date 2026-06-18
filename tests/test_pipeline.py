# test_pipeline.py
import asyncio
import sys

import socketio

# Instantiate a standalone Socket.IO test client
sio = socketio.AsyncClient()

TARGET_HOST = "http://localhost:8001"

print("🧪 Starting End-to-End System Presentation Tester...")


@sio.event
async def connect():
    print("🔌 [CONNECTED] Successfully shaken hands with FastAPI/Socket.IO backend!")


@sio.event
async def disconnect():
    print("🔌 [DISCONNECTED] Pipeline socket closed.")


# Listen for the backend response payload
@sio.on("chat_response")
def on_chat_response(data):
    print("\n📥 [BACKEND RESPONSE RECEIVED]")
    print(f"   💬 Text: {data.get('answer')}")
    print("-" * 70)


async def run_presentation_simulation():
    try:
        # Connect to the running backend
        await sio.connect(TARGET_HOST)
        await asyncio.sleep(1)  # Brief pause to stabilize connection state

        print("\n🚀 TEST 1: Simulating an explicit Municipal Waste RAG Query...")
        print("   Action: Asking about 'computer keyboard' in German mode.")
        test_payload_rag = {
            "item": "computer keyboard",
            "question": "In welche Tonne kommt meine alte Tastatur und muss ich das Kabel abschneiden?",
            "language": "de",
        }
        await sio.emit("chat_message", test_payload_rag)

        # Wait 4 seconds to let the RAG model finish execution and print out its result
        await asyncio.sleep(4)

        print(
            "\n🚀 TEST 2: Simulating out-of-scope General Query (The 'Apple Stock' Test)..."
        )
        print("   Action: Asking an unrelated market question in English mode.")
        test_payload_general = {
            "item": "computer keyboard",  # Previous scan context still active on frontend
            "question": "Can you check the current status of Apple and its stock performance?",
            "language": "en",
        }
        await sio.emit("chat_message", test_payload_general)

        # Wait 4 seconds for the general LLM fallback response
        await asyncio.sleep(4)

    except Exception as e:
        print(f"❌ Test runner encountered an exception: {e}")
        print(
            "💡 Make sure your main.py server is running at port 8001 before firing up this test script."
        )
    finally:
        await sio.disconnect()


if __name__ == "__main__":
    try:
        asyncio.run(run_presentation_simulation())
    except KeyboardInterrupt:
        print("\n🛑 Test terminated manually.")
        sys.exit(0)
