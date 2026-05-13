# src/predict.py

import sys
import tensorflow as tf
import numpy as np
from tensorflow.keras.preprocessing import image
from pathlib import Path

# Import the RAG assistant from your rag folder
from rag.chatbot import RecyclingAssistant

MODEL_PATH = "models/waste_classifier.keras"

class_names = [
    "battery",
    "biological",
    "cardboard",
    "clothes",
    "glass",
    "metal",
    "paper",
    "plastic",
    "shoes",
    "trash"
]

# Load model once at startup
# Note: compile=False is safer if you only need the model for inference
model = tf.keras.models.load_model(MODEL_PATH)

def predict(img_path):
    if not Path(img_path).exists():
        print(f"❌ File not found: {img_path}")
        return

    # 1. Load and Preprocess Image
    img = image.load_img(img_path, target_size=(224, 224))
    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    
    # Use MobileNetV2's specific preprocessing (scales to [-1, 1])
    img_array = tf.keras.applications.mobilenet_v2.preprocess_input(img_array)

    # 2. Run Classification
    predictions = model.predict(img_array, verbose=0)
    predicted_index = np.argmax(predictions)
    predicted_class = class_names[predicted_index]
    confidence = float(np.max(predictions))

    print("\n" + "="*30)
    print("✅ CLASSIFICATION RESULT")
    print("="*30)
    print(f"Target Image: {img_path}")
    print(f"Detected As:  {predicted_class.upper()}")
    print(f"Confidence:   {confidence:.2%}")
    print("="*30)

    # 3. Trigger RAG Assistant
    print("\n🤖 CONSULTING RECYCLING ASSISTANT...")
    try:
        assistant = RecyclingAssistant()
        # Ensure the vector store is loaded before asking
        assistant.load_db() 
        
        # Get AI advice based on the detected class
        ai_advice = assistant.ask(predicted_class)
        
        print("\n📝 DISPOSAL GUIDANCE:")
        print(ai_advice)
        print("="*30)
    except Exception as e:
        print(f"⚠️ RAG Assistant Error: {e}")
        print("Make sure you have run assistant.ingest_docs() at least once.")

    return predicted_class, confidence

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage:")
        print("python src/predict.py path/to/image.jpg")
        sys.exit(1)

    predict(sys.argv[1])