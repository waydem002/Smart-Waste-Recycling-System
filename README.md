# Smart Waste AI System

Real-time waste recognition and location-aware recycling guidance for Germany.

The system combines computer vision, a local Retrieval-Augmented Generation (RAG) knowledge base, and a multilingual web interface. A user can scan an object with a camera or ask a question by text or voice. The system retrieves relevant waste guidance and uses a Groq-hosted language model to explain it in the selected language.

## Project Status

The current prototype is operational for local development and demonstration.

- Real-time browser camera streaming over Socket.IO
- YOLO-World object detection with temporal stabilization
- Local FAISS knowledge base using PDF and text sources
- Germany-wide guidance with optional state and municipality context
- Speyer-specific document support
- Text and voice assistant workflows
- Multilingual camera, chat, and voice responses
- React/Vite frontend and FastAPI/Socket.IO backend

The system is not a legal authority. Waste rules can change and local collection practices may differ. Answers should be treated as guidance and verified against the responsible waste authority for operational deployment.

## Architecture

```text
Browser camera, text, or voice input
                |
                v
        React + Vite frontend
                |
        Socket.IO over port 8001
                |
                v
       FastAPI / Python backend
          |               |
          v               v
   YOLO-World vision    WasteRAG
          |               |
          +-------+-------+
                  v
        Retrieved rule context
                  |
                  v
          Groq chat model
                  |
                  v
       Advice returned to browser
```

## Main Components

| Area | Implementation | Responsibility |
| --- | --- | --- |
| Frontend | React, Vite, Tailwind CSS | Camera controls, language/location selection, advice display, chat, voice UI |
| Transport | Socket.IO | Real-time frames and advice events |
| Backend | FastAPI, Uvicorn, Python | Session handling, camera processing, request orchestration |
| Vision | Ultralytics YOLO-World | Open-vocabulary object detection |
| Retrieval | LangChain, FAISS | Document loading, chunking, embeddings, similarity search |
| Embeddings | `all-MiniLM-L6-v2` | Semantic document retrieval |
| Generation | Groq via `langchain-groq` | Concise multilingual explanations |
| Local sources | `rag/documents/` | German recycling rules and municipal documents |

## Quick Start

### Requirements

- macOS, Linux, or Windows
- Python 3.11 recommended
- Node.js 18 or later
- npm 9 or later
- A configured Groq API key
- Optional Hugging Face token for embedding downloads

### Backend

Use the project environment. Running the backend with the system Python may produce missing-package errors.

```bash
conda activate smart-waste-system-env
pip install -r requirements.txt
python main.py
```

The backend listens on `http://localhost:8001`.

### Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

### Environment Variables

Keep credentials in a local `.env` file or shell environment. Do not commit secrets.

```text
GROQ_API_KEY=<your-groq-key>
GROQ_MODEL=openai/gpt-oss-120b
HF_TOKEN=<optional-hugging-face-token>
```

`GROQ_MODEL` is configurable because model availability depends on the Groq account.

## User Flow

1. Choose the response language.
2. Choose `Germany-wide`, a German state, or a supported municipality such as `Speyer, RP`.
3. Enable the camera or open the chat/voice assistant.
4. For camera use, hold the object steadily until detection stabilizes.
5. Review the retrieved recycling guidance and its local context.

The camera pipeline uses frame throttling and temporal smoothing. These controls are deliberately conservative because stable detection is more important than processing every frame.

## Location Model

Location is additive and does not replace the existing knowledge base.

```text
Municipality-specific source
        |
State-specific source when available
        |
Germany-wide source
```

The current local municipality source is Speyer. The state selector includes all 16 German states, but a selected state should not be interpreted as complete state-specific legal coverage until verified sources are added.

## Testing and Validation

```bash
python -m py_compile main.py rag/chatbot.py src/rag_engine.py src/location.py
python -c "from src.location import normalize_location; print(normalize_location({'state_code': 'RP', 'municipality': 'Speyer'}))"
cd frontend && npm run lint && npm run build
```

The end-to-end Socket.IO test requires the backend to be running:

```bash
python tests/test_pipeline.py
```

## Documentation

The documentation index is available at [docs/README.md](docs/README.md).

- [System architecture](docs/system_architecture.md)
- [RAG and knowledge base](docs/rag_pipeline.md)
- [Vision pipeline](docs/vision_pipeline.md)
- [Frontend and communication](docs/frontend_and_communication.md)
- [Data and model training](docs/model_training.md)
- [Project report](docs/project_report.md)
- [Roadmap](docs/future_tasks.md)
- [Development history](docs/development_history.md)

## Authors

Waheed and Sadeeq
