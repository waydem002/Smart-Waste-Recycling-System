# Model Training and Evaluation

## 1. Models in the Repository

The repository contains more than one model path:

- A TensorFlow/Keras transfer-learning classifier in `models/` and `src/`.
- YOLO weights used by the current real-time vision path.
- YOLO-World weights used by `main.py` for open-vocabulary detection.

The current browser application uses YOLO-World through the backend. The Keras classifier remains part of the research and offline prediction work.

## 2. Dataset Classes

The expanded waste dataset contains ten classes:

```text
battery, biological, cardboard, clothes,
glass, metal, paper, plastic, shoes, trash
```

Data is organized under `data/raw/`, with prepared `train/`, `validation/`, and `test/` directories.

## 3. Transfer-Learning Path

The early classifier work used MobileNetV2 with 224 x 224 RGB images, normalized pixel values, global average pooling, and a softmax classification head. Earlier experiments reported a low validation score before calibration and stronger confidence on selected samples. These results should not be treated as a complete benchmark because the evaluation protocol and dataset balance require further documentation.

## 4. Current Vision Path

The live application uses Ultralytics YOLO-World for open-vocabulary detection. This is useful when the user presents objects such as bottles, boxes, phones, or keyboards that are not limited to the ten training folder names.

## 5. Evaluation Requirements

Before production use, evaluation should report:

- class-level precision, recall, and F1 score;
- confusion matrix;
- confidence calibration;
- false detections from people, furniture, and background objects;
- performance under different lighting and camera distances;
- camera stabilization latency;
- location and language response correctness.

## 6. Reproducibility

Record the dataset version, model weights, confidence threshold, input resolution, environment, and test split for every evaluation run. Do not describe a sample confidence value as overall model accuracy.
