# Model Training Documentation

**Project:** AI-Driven Waste Classification for Smart Recycling Systems

---

## 1. Dataset Information

* Dataset: Waste Image Dataset
* Classes:

  * cardboard
  * glass
  * metal
  * paper
  * plastic
  * trash
* Image Size: 224 × 224
* Data Location: `data/raw/`

---

## 2. Data Preparation

* Images resized to 224x224.
* Pixel values normalized (scaled to 0–1).
* Dataset split into:

  * Training set
  * Validation set
  * Test set

---

## 3. Model Architecture

* Framework: TensorFlow / Keras
* Transfer Learning Model: MobileNetV2 
* Final Layers:

  * Global Average Pooling
  * Dense layer
  * Softmax output (6 classes)

---

## 4. Training Configuration

* Optimizer: Adam
* Loss Function: Categorical Crossentropy
* Metrics: Accuracy
* Batch Size: =32
* Epochs: =10
---

## 5. Training Results

* Best Validation Accuracy: = 0.28  (28%)
* Training completed successfully.
* Best model saved as:

```
models/waste_classifier.keras
```

---

## 6. Prediction Pipeline

* Prediction script: `src/predict.py`
* Accepts image path input.
* Outputs:

  * Predicted waste class
  * Confidence score

---

## 7. Current Model Status

✅ Model trained
✅ Model saved
✅ Prediction working

---

## 8. Next Model Improvements

* Add data augmentation.
* Handle class imbalance.
* Fine-tune base model layers.
* Improve accuracy before deployment.
