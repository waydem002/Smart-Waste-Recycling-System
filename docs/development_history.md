# Development History

This document consolidates the earlier daily progress notes into a durable project history. It is historical context, not a replacement for the current architecture or setup instructions.

## Phase 1: Dataset and Classifier Foundation

- The project structure and documentation directory were created.
- The raw waste image dataset was inspected and organized.
- The initial scope used six broad waste classes.
- The dataset was expanded to ten classes: battery, biological, cardboard, clothes, glass, metal, paper, plastic, shoes, and trash.
- MobileNetV2 transfer-learning experiments were prepared with 224 x 224 RGB inputs.
- TensorFlow and Apple Silicon compatibility issues were resolved during experimentation.
- A double-softmax issue was identified and corrected in the prediction path.
- Biological samples demonstrated the need for difficult-example testing because brown organic objects can resemble cardboard.

## Phase 2: Retrieval-Augmented Guidance

- German recycling documents were collected under `rag/documents/`.
- PDF and text ingestion was implemented with LangChain.
- Documents were split into overlapping chunks and embedded with `all-MiniLM-L6-v2`.
- FAISS was introduced for semantic retrieval.
- Groq-hosted chat generation was added to explain retrieved guidance and support multilingual responses.

## Phase 3: Vision Integration

- The project moved from manual prediction experiments toward live camera interaction.
- OpenCV and Ultralytics models were evaluated for object detection.
- Background-label filtering, confidence thresholds, frame history, and cooldown logic were introduced to reduce unstable detections and repeated requests.

## Phase 4: Full-Stack Migration

- The system moved to a React/Vite frontend and FastAPI/Socket.IO backend.
- The browser became responsible for camera capture and interface state.
- The backend became responsible for image decoding, vision inference, retrieval, and response generation.
- Socket.IO events were introduced for frames, processed images, advice, chat, and scan reset.

## Phase 5: Location and Language Context

- All 16 German states were added to the frontend location selector.
- Speyer municipal documents were classified separately from national sources.
- Location context was added without replacing the existing RAG setup.
- Camera response language was made explicit so the selected language overrides the internal English camera query.
- Groq model selection became configurable through `GROQ_MODEL` after the original model became unavailable.

## Current Direction

The project is now focused on reliability and professional documentation: source metadata, disposal-route modeling, transparent scope, automated tests, and incremental municipality support.
