# System Architecture

## 1. Purpose

The Smart Waste AI System provides interactive waste-sorting guidance for Germany. It accepts either a detected object from the browser camera or a user question, retrieves relevant rule documents, and returns a concise explanation in the selected language.

## 2. Current Architecture

```text
React/Vite browser
  - camera capture
  - language and location selection
  - chat and voice controls
          |
          | Socket.IO
          v
FastAPI + Uvicorn backend
  - session state
  - frame decoding
  - YOLO-World inference
  - request orchestration
          |
          +--> WasteRAG
          |      - PDF/text loading
          |      - scope metadata
          |      - FAISS similarity search
          |
          +--> Groq chat model
                 - explanation
                 - translation
                 - concise response formatting
```

## 3. Camera Data Flow

1. The browser captures a frame every 800 ms while scanning is enabled.
2. The frame is compressed and sent through the `frame` Socket.IO event.
3. The backend decodes the image and runs YOLO-World.
4. Background labels are ignored.
5. The backend keeps a six-frame history and requires three matching detections before triggering advice.
6. The stabilized label is sent to the RAG assistant.
7. The response is emitted through `new_advice`.

The detection and stabilization settings are intentionally conservative. Language and location handling should not modify this pipeline without a separate validation cycle.

## 4. Chat and Voice Data Flow

Text and voice requests use the `chat_message` event. The payload contains the question, selected language, optional detected item, and optional location. The backend retrieves context and returns a `chat_response` event. Voice mode uses the browser Speech Recognition and Speech Synthesis APIs around the same backend event.

## 5. Location Scope

Documents are classified as either national or municipality-specific. The current municipality-specific sources are for Speyer, Rheinland-Pfalz.

```text
No location selected       -> Germany-wide sources
State selected              -> matching regional sources plus national sources
Speyer selected             -> Speyer sources plus national sources
```

The location selector is an availability context, not a claim that every state has a complete legal document collection.

## 6. Design Principles

- Keep document retrieval separate from language-model explanation.
- Keep camera stability logic separate from language and location logic.
- Prefer official sources for legal and municipal rules.
- Make source scope and uncertainty visible before production deployment.
- Keep the existing Germany-wide behavior as a fallback.
