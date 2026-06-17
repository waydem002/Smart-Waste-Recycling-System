# 🏗️ Technical Documentation: WebSocket Backend & Event-Driven Architecture

This document details the transition to an event-driven model for the Smart Waste System, enabling real-time communication between the Vision Engine and the Web Frontend.

---

## 1. Overview
The system has evolved from a synchronous request-response model to an **Event-Driven Architecture**. This utilizes a "Push" mechanism where the backend initiates data transfer to the frontend as soon as a visual trigger is processed by the AI.

[Image of Event-Driven Architecture Diagram]

---

## 2. Component Logic

### A. FastAPI + Socket.io
* **Role:** Real-time Communication Hub.
* **Function:** Maintains a persistent, open tunnel (bi-directional) with the React client.
* **Benefit:** Eliminates the need for the frontend to poll the server, significantly reducing network overhead and latency.

### B. Internal Bridge Endpoint (`/internal/update`)
* **Role:** Process-to-Process Communication.
* **Function:** Acts as a secure gateway for the Vision process (OpenCV/YOLO) to inject data into the Web Server process. 
* **Logic:** Vision Script (POST) -> FastAPI -> RAG Engine -> Socket.io (Emit).

### C. Asynchronous Emission
* **Implementation:** `await sio.emit('new_advice', data)`
* **Function:** Broadcasts recycling advice to all connected dashboards simultaneously.
* **Concurrency:** Operates within the FastAPI `async` event loop, ensuring the system remains responsive even under high load.

---

## 3. Communication Diagram (The Flow)

1.  **Producer (Vision Engine):** Identifies a waste item (e.g., "plastic bottle") and sends an internal POST request.
2.  **Broker (FastAPI + Socket.io):** Receives the trigger, runs the RAG logic to get German-specific rules, and emits a socket event.
3.  **Consumer (React Frontend):** Listens for the event and instantly updates the UI with the new advice.

---

## 4. Key Benefit: Decoupling
This architecture provides superior structural flexibility:
* **Hardware Independence:** The Vision script (camera) can run on low-power edge hardware (e.g., Raspberry Pi) located at the bin.
* **Centralized Intelligence:** The heavy LLM and Vector DB logic can run on a powerful central server.
* **Scalability:** Multiple bins (Producers) can send data to a single centralized dashboard (Consumer).

---

## 5. Technical Stack (Real-Time Layer)
| Layer | Technology |
| :--- | :--- |
| **Protocol** | WebSockets (Socket.io) |
| **Backend** | FastAPI (Python) |
| **Server Engine** | Uvicorn (ASGI) |
| **Client Library** | Socket.io-client (JS) |

---
