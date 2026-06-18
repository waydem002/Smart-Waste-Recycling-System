# vision/detector.py

import time

import cv2
import requests
from ultralytics import YOLOWorld


class WasteVision:
    def __init__(self, source=0, api_url="http://localhost:8000/api/waste"):
        print("🔮 Initializing Open-Vocabulary YOLO-World Engine...")
        self.model = YOLOWorld("yolov8s-worldv2.pt")
        print("✅ YOLO-World running with its full open-vocabulary brain.")

        # Initialize video capture
        self.cap = cv2.VideoCapture(source)

        # Initialize timing and backend config
        self.last_detection_time = 0.0
        self.api_url = api_url

    def start_detection(self):
        print("👀 Vision System Live. Press 'q' to stop.")

        if not self.cap or not self.cap.isOpened():
            print("❌ Unable to open video source.")
            return

        while self.cap.isOpened():
            success, frame = self.cap.read()
            if not success:
                print("❌ Failed to read frame from camera.")
                break

            results = self.model(frame, conf=0.5, verbose=False)

            for r in results:
                for box in r.boxes:
                    label = self.model.names[int(box.cls[0])]

                    # Ignore human presence/furniture background noise
                    if label in ["person", "chair", "table", "desk", "room", "wall"]:
                        continue

                    x1, y1, x2, y2 = map(int, box.xyxy[0])
                    cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                    cv2.putText(
                        frame,
                        label,
                        (x1, y1 - 10),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.5,
                        (0, 255, 0),
                        2,
                    )

                    current_time = time.time()

                    # Send detection every 8 seconds max
                    if current_time - self.last_detection_time > 8:
                        print(f"🚀 Sending {label} to Dashboard...")
                        try:
                            requests.post(self.api_url, json={"item": label}, timeout=5)
                            self.last_detection_time = current_time
                        except Exception as e:
                            print(f"⚠️ Backend connection failed: {e}")

            cv2.imshow("Waste Detection Feed", frame)
            if cv2.waitKey(1) & 0xFF == ord("q"):
                break

        self.cap.release()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    WasteVision().start_detection()
