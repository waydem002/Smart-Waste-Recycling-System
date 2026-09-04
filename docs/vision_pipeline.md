# Vision Pipeline

## 1. Current Implementation

The browser camera is controlled by `frontend/src/App.jsx`. Frames are sent to the Python backend through Socket.IO. The backend uses Ultralytics YOLO-World with the `yolov8s-worldv2.pt` weights.

## 2. Stabilization Flow

1. The user enables the camera.
2. The browser captures a frame every 800 ms.
3. The image is encoded as JPEG with quality `0.55`.
4. The backend runs object detection with a confidence threshold of `0.5`.
5. Obvious background labels such as people, chairs, tables, desks, rooms, and walls are ignored.
6. The backend keeps the latest six labels.
7. A label must appear at least three times in that window before it is considered stable.
8. A four-second cooldown prevents immediate duplicate advice.
9. The stabilized label is sent to the RAG assistant.

## 3. Language and Location

The browser includes the selected language and location with every frame. The backend stores them per connection and passes them into the advice request. Camera stabilization is independent from both settings.

## 4. Response Events

The backend emits `processed_frame` for the annotated camera frame and `new_advice` for the completed guidance response.

The `new_advice` payload currently includes:

- detected item;
- preliminary bin label when no regional context is selected;
- confidence;
- bounding box;
- generated response;
- model source;
- location context.

## 5. Stability Constraints

The camera path is sensitive to lighting, object position, background clutter, and model latency. Do not change frame interval, confidence threshold, history length, or cooldown casually. Test any camera adjustment independently from language, RAG, and location changes.

## 6. Known Limitation

The preliminary bin mapper is a heuristic. Some materials require routes rather than household bin colors, including deposit containers, glass packaging, batteries, electronics, and hazardous waste. A future deterministic disposal-route layer should replace or qualify this display.
