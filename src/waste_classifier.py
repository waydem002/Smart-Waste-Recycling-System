import argparse
import os
import sys

import numpy as np
import tensorflow as tf
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

# 1. SETUP & PATHS
MODEL_PATH = "models/best_transfer_model.keras"

# Synchronized with your actual 'ls data/train' output
CLASS_NAMES = [
    "battery",
    "biological",
    "cardboard",
    "clothes",
    "glass",
    "metal",
    "paper",
    "plastic",
    "shoes",
    "trash",
]

BIN_MAP = {
    "battery": "🟡 Sondermüll (Special Waste)",
    "biological": "🟤 Bioabfall (Brown Bin)",
    "cardboard": "🔵 Altpapier (Blue Bin)",
    "clothes": "📦 Altkleider-Container",
    "glass": "🫙 Altglas-Container",
    "metal": "🟡 Gelbe Tonne",
    "paper": "🔵 Altpapier (Blue Bin)",
    "plastic": "🟡 Gelbe Tonne",
    "shoes": "📦 Altkleider-Container (Schuhe)",
    "trash": "⚫️ Restmüll (Black Bin)",
}


# 2. LOAD MODEL (Reusable Logic)
def load_trained_model(is_dry_run=False):
    """
    Loads the model from disk or creates a dummy model for CI dry runs.
    """
    custom_dict = {"preprocess_input": preprocess_input}

    # 1. Try to load the actual model if it exists
    if os.path.exists(MODEL_PATH):
        try:
            model = tf.keras.models.load_model(MODEL_PATH, custom_objects=custom_dict)
            print("✅ Model loaded successfully!")
            return model
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            sys.exit(1)

    # 2. If model is missing but we are in CI (dry-run), bypass the error
    elif is_dry_run:
        print("⚠️ Model file not found. Creating a dummy model for CI testing...")
        # Simple architecture to verify class output count
        dummy_model = tf.keras.Sequential(
            [
                tf.keras.layers.Input(shape=(224, 224, 3)),
                tf.keras.layers.Flatten(),
                tf.keras.layers.Dense(10),  # Matches our 10 classes
            ]
        )
        return dummy_model

    # 3. Fail if the model is missing and it's NOT a dry-run
    else:
        print(f"❌ Error: Model not found at {MODEL_PATH}")
        print("Hint: Check if the file is ignored by .gitignore")
        sys.exit(1)


# 3. THE CORE FUNCTION
def identify_and_sort(model, image_input, is_array=False):
    """
    Handles both real image paths and dummy numpy arrays for testing.
    """
    if not is_array:
        img = tf.keras.utils.load_img(image_input, target_size=(224, 224))
        img_array = tf.keras.utils.img_to_array(img)
        img_array = np.expand_dims(img_array, axis=0)
    else:
        img_array = image_input

    # Predict
    predictions = model.predict(img_array, verbose=0)
    # Applying softmax to normalize outputs into probabilities
    score = tf.nn.softmax(predictions[0])

    class_idx = np.argmax(score)
    confidence = 100 * np.max(score)
    item = CLASS_NAMES[class_idx]

    return item, confidence, BIN_MAP[item]


# 4. EXECUTION WITH CLI ARGUMENTS
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Smart Waste Classifier MLOps")
    parser.add_argument("--dry-run", action="store_true", help="CI/CD Smoke Test")
    parser.add_argument("--image", type=str, help="Path to waste image")

    args = parser.parse_args()

    # Determine if we need the real model or the CI dummy model
    model = load_trained_model(is_dry_run=args.dry_run)

    # Case A: CI/CD Smoke Test (No image needed)
    if args.dry_run:
        print("🧪 Performing CI Smoke Test...")
        dummy_input = np.random.rand(1, 224, 224, 3).astype(np.float32)
        item, conf, bin_info = identify_and_sort(model, dummy_input, is_array=True)
        print(f"✅ Success! Model predicted '{item}' with bin: {bin_info}")
        sys.exit(0)

    # Case B: Standard Inference
    test_image = args.image if args.image else "data/test/trash/trash_331.jpg"

    if os.path.exists(test_image):
        item, conf, bin_info = identify_and_sort(model, test_image)
        print("\n" + "=" * 30)
        print(f"RESULT: {item.upper()}")
        print(f"CONFIDENCE: {conf:.2f}%")
        print(f"WHERE TO PUT IT: {bin_info}")
        print("=" * 30 + "\n")
    else:
        print(f"❌ Image not found: {test_image}")
