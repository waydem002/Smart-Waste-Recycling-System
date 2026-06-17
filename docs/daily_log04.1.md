# Technical Documentation: Phase 3 - Full-Stack React & FastAPI Migration

This document records the architectural shift from a monolithic terminal/Streamlit application to a professional Full-Stack Web Architecture using React and FastAPI.

---

## 1. Architectural Overview
The system has been decoupled into a client-server model to enhance scalability, performance, and user interface customization. This allows for a dedicated frontend in JavaScript and a high-performance backend in Python.

### The Full-Stack Flow:
1.  **Frontend (React):** Manages the user interface, webcam stream, and state.
2.  **API Bridge (FastAPI):** Acts as the intermediary, receiving requests from the browser and calling the RAG engine.
3.  **Backend (Python RAG):** Processes vector searches and generates AI responses via Groq.

---

## 2. Frontend Specifications: React & Tailwind CSS
To provide a modern, responsive user experience, the frontend was rebuilt using the following stack:

* **Vite:** Used as the build tool for extremely fast development and optimized production bundles.
* **Tailwind CSS:** A utility-first CSS framework used to build a custom, responsive design without writing heavy CSS files.
* **Lucide React:** Icon library for professional UI visual cues.
* **Webcam API:** Leverages native browser capabilities to capture images for processing, eventually replacing the local OpenCV window.

---

## 3. Backend Specifications: FastAPI
FastAPI was selected to serve as the application's backbone due to its asynchronous capabilities and native JSON support.

* **RESTful Endpoints:** * `POST /ask`: Receives identified object labels and returns disposal instructions.
    * `POST /detect` (Planned): Accepts image blobs for server-side YOLO processing.
* **CORS Configuration:** Configured with `CORSMiddleware` to allow secure communication between the React frontend (typically port 5173) and the Python backend (port 8000).

---

## 4. Why Full-Stack? (Technical Rationale)
1.  **Separation of Concerns:** The UI logic is isolated from the heavy AI/Machine Learning logic.
2.  **Cross-Platform Potential:** By using a web stack, the assistant can now be accessed via mobile browsers as a Progressive Web App (PWA).
3.  **Real-Time Interactivity:** React's virtual DOM allows the AI's advice to appear instantly on screen without refreshing the page.

---

## 5. Technical Stack Update (Current)
| Component | Technology | Role |
| :--- | :--- | :--- |
| **Frontend UI** | React + Vite | Interactive Dashboard |
| **Styling** | Tailwind CSS | Responsive Visual Design |
| **API Layer** | FastAPI | Request Routing & Bridge |
| **Detection** | YOLOv8 (Python) | Computer Vision Logic |
| **Intelligence** | Llama 3.3 (Groq) | RAG Logic & Generation |
| **Storage** | FAISS | Vector Knowledge Base |

---

## 6. Next Implementation Steps
* Setting up the React project structure.
* Creating the `CameraView` component.
* Creating the `AdvicePanel` component to display RAG results beautifully.
* Connecting the Frontend to the `/ask` API endpoint.

---
