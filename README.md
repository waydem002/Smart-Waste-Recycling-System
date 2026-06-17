# ♻️ Smart Waste AI System: Real-Time Municipal Classification Infrastructure

An advanced, real-time computer vision and asynchronous conversational AI system designed to eliminate municipal recycling stream cross-contamination. Utilizing a decoupled frontend-backend architecture over high-speed WebSockets, the platform delivers zero-shot target localization and multi-language anti-hallucination Retrieval-Augmented Generation (RAG) to enforce compliance with complex regional disposal guidelines.

---

## 👥 Authorship & Project Context
* **Developers:** Sadeeq & Waheed
* **Target Audience:** Academic Evaluation Jury / Municipal Infrastructure Representatives
* **Deployment Scope:** Urban Recycling Compliance & Public Smart Bin Integration

---

## 🚀 Key Architectural Features

* **Targeted Zero-Shot Vision Engine:** Driven by `YOLO-World (yolov8s-worldv2)`, customized to eliminate guessing or model drifting. Target categories include: `smartphone`, `cardboard box`, `glass bottle`, `aluminum beverage can`, and `computer keyboard`.
* **Anti-Hallucination Camera RAG:** Uses a local vector database indexing **40 official municipal legal documents** to map items directly to strict German disposal streams (e.g., *Sondermüll*, *Gelbe Tonne*, *Altpapier*).
* **Intelligent Request Routing Matrix:** Dynamically monitors incoming user text/voice payloads. Routes recycling queries to the local RAG engine and seamlessly passes out-of-scope conversational topics to a stateless, large-scale general LLM framework (`Llama-3.3-70b-versatile` via Groq) without crashing or timing out.
* **Multilingual Fluid Voice Assistant:** Fully integrated voice synthesis loop supporting native parsing and audio execution across *German (de)*, *English (en)*, *Turkish (tr)*, *Spanish (es)*, and *French (fr)* with memory-guarded references preventing mid-sentence audio garbage collection dropouts.
* **Lag-Free Frame Throttling Logic:** High-efficiency browser image processing capped at ~1.2 FPS with downscaled quality parameters (`0.55`) to clear the Socket.IO network pipe, ensuring instantaneous audio and text responses during active user prompts.

---

## 🏗️ System Architecture & Data Flow

+------------------------------------------------------------+
|             REACT FRONTEND RECONGNITION CLIENT             |
|  - WebRTC Video Stream Capture (Throttled @ 800ms intervals)  |
|  - Web Speech API Native Multilingual Recognition          |
+------------------------------------------------------------+
│
Socket.IO WebSockets (Port 8001)
│
▼
+------------------------------------------------------------+
|                  FASTAPI BACKEND ROUTER                    |
+------------------------------------------------------------+
│
Is Incoming Event Video Frame?
/

YES                             NO (Voice/Text Input)
/

▼                                  ▼
┌──────────────────────────┐      ┌──────────────────────────┐
│ YOLO-World Vision Core   │      │ Intelligent Query Router │
│ - Conf Threshold: 0.55   │      └────────────┬─────────────┘
│ - Frame Smoothing Cache  │                   │
└──────────┬───────────────┘         Is Request Waste-Related?
│                           /

▼                         YES                    NO
┌──────────────────────────┐         /

│ Direct Bin Categorizer   │        ▼                          ▼
│ (e.g., Sondermüll)       │  ┌──────────────────────┐  ┌──────────────┐
└──────────────────────────┘  │ 40-Doc Municipal RAG │  │ Stateless    │
│ (Strict Local Rules) │  │ Llama-3.3 Core│
└──────────────────────┘  └──────────────┘


---

## 📁 Repository Structure

```text
smart-waste-system/
├── main.py                     # Main Asynchronous FastAPI & Socket.IO Backend Server
├── rag/
│   ├── __init__.py
│   └── chatbot.py              # Local Vector Store Index & Compliance Document Core
├── tests/
│   └── test_pipeline.py        # Automated E2E Integration Presentation Simulator
├── src/
│   ├── components/
│   │   └── VoiceAssistant.jsx  # Fixed Memory-Safe Conversational Audio Interface
│   └── App.jsx                 # Camera Controller & Network Payload Buffer System
├── package.json                # Frontend Dependency Profiles
└── README.md                   # System Documentation Layout

⚙️ Hardware & Software Requirements

System Pre-requisites
Operating System: macOS (Optimized for Apple Silicon via MPS) / Windows 11 / Linux Ubuntu 22.04 LTS

Python Engine: Version 3.10 or higher

Runtime Node Environment: Node.js v18+ & npm v9+

Base Python Environment Dependencies
fastapi & uvicorn[standard]

python-socketio & asyncio

ultralytics (YOLO-World Vision Modules)

opencv-python & numpy

langchain-groq

🛠️ Local Installation & Deployment Steps
1. Environment Setup
Clone the repository and initialize a virtual package manager (Conda or venv):

git clone [https://github.com/your-repo/smart-waste-system.git](https://github.com/your-repo/smart-waste-system.git)
cd smart-waste-system

# Initialize and activate your presentation environment
conda activate smart-waste-system-env
pip install -r requirements.txt

2. Configure Local Authentication Keys
Export your application variables to provide connection lanes to the Groq processing backbone:

export GROQ_API_KEY="your_production_groq_api_key_here"
3. Launching the Backend Server Platform
Run the asynchronous framework execution script using uvicorn:

python main.py

The system will index your 40 local data sources, spin up the targeted YOLO weights, and establish websocket listeners on http://localhost:8001.

4. Compiling the Client Interface
Open a clean, secondary terminal workspace to boot up your React framework:

npm install
npm run dev

🧪 Pre-Defense System Validation (test_pipeline.py)
To prove system capability before performing live physical object tracking in front of municipal or academic juries, an automated test runner script is located inside the testing suite.

Run this verification script while your server backend is active:

python tests/test_pipeline.py

Expected Validation Profile Logs:

1. Scenario A (Municipal Waste Match): Dispatches German query for a keyboard. Backend selects [Secure RAG Pipeline], maps object safely to Sondermüll, extracts raw instructional notes, and pushes output text safely back to the client interface.

2. Scenario B (Out of Scope Outbound General LLM): Dispatches English financial request. Backend isolates request context, selects [Stateless General LLM], completely bypasses recycling records, and renders conversational context gracefully.