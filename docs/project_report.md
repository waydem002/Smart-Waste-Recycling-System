# Smart Waste AI System: Project Report

## Abstract

The Smart Waste AI System is a multilingual recycling assistant designed to support waste identification and disposal guidance in Germany. It combines browser-based camera capture, open-vocabulary computer vision, local document retrieval, and language-model explanation. The project focuses on reducing uncertainty during waste sorting while recognizing that disposal rules can vary by municipality.

## 1. Problem Statement

Waste-sorting guidance is difficult when an object is visually ambiguous, instructions are written in technical German, or local rules differ from general national guidance. A useful assistant must connect an observed object with trustworthy written guidance and communicate the result clearly to users with different language backgrounds.

## 2. Objectives

- Detect common waste-related objects through a browser camera.
- Retrieve relevant German recycling guidance from local documents.
- Explain the retrieved guidance in the user-selected language.
- Support Germany-wide context and optional regional context.
- Provide a responsive interface for camera, text, and voice interaction.
- Keep the system modular enough to add verified municipality sources later.

## 3. Method

The system uses a two-stage intelligence pipeline:

1. YOLO-World identifies and stabilizes an object label from camera frames.
2. The RAG assistant retrieves relevant PDF or text chunks from a FAISS index and passes them to a Groq chat model for explanation.

The retrieval layer is deliberately separate from the generation layer. This allows the project to improve documents and source metadata without replacing the conversational interface.

## 4. System Implementation

The frontend is built with React and Vite. It manages camera permissions, frame throttling, language selection, location selection, advice rendering, chat, and voice controls. The backend is built with FastAPI, Uvicorn, and Socket.IO. It handles sessions, image decoding, YOLO-World inference, temporal smoothing, RAG retrieval, and response emission.

The current camera stabilization requires three matching labels among the last six frames and uses a four-second cooldown. These settings are kept conservative because unstable detection harms user trust.

## 5. Knowledge and Location Model

The system supports three practical levels of context:

- Germany-wide guidance for general use.
- State selection for future regional coverage and user context.
- Municipality-specific documents when an official local pack exists.

Speyer is the current municipality-specific example. The project intentionally does not attempt to maintain every German city manually. A source manifest and incremental municipality packs are more sustainable.

## 6. Current Results

The prototype currently provides:

- real-time browser-to-backend camera streaming;
- stabilized YOLO-World object labels;
- local PDF/text retrieval with FAISS;
- multilingual camera, chat, and voice responses;
- state and municipality selection;
- responsive desktop and mobile interface;
- configurable Groq model selection.

Frontend linting and production build checks pass. Backend modules compile successfully. Runtime quality still depends on model availability, source quality, camera conditions, and the configured environment.

## 7. Limitations

- The knowledge base is not yet a complete legal collection for all German states or municipalities.
- Source authority and verification dates are not yet represented consistently.
- The preliminary household-bin mapper is not a complete disposal-route engine.
- Computer-vision confidence is affected by lighting, clutter, framing, and object similarity.
- The system should not be presented as a legal authority without an official-source governance process.

## 8. Ethical and Operational Considerations

The system should avoid confident claims when the evidence is incomplete. It should show or retain source scope, avoid storing camera frames unnecessarily, protect API credentials, and make clear when guidance is Germany-wide rather than municipality-specific.

## 9. Future Work

The highest-value improvements are source metadata, deterministic disposal routes, health checks, test coverage, and carefully selected municipality packs. Camera stabilization should remain unchanged until these surrounding reliability improvements are validated.

## 10. Conclusion

The project demonstrates a practical architecture for multilingual recycling assistance: computer vision identifies the object, retrieval provides grounded guidance, and the language model explains the result. Its strongest path toward professional deployment is not collecting every city immediately, but making source scope, freshness, uncertainty, and disposal routes explicit.
