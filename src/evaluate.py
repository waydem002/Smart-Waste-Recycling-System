import tensorflow as tf
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

# 1. Load the model WITH custom objects
try:
    custom_dict = {"preprocess_input": preprocess_input}
    model = tf.keras.models.load_model(
        "models/best_transfer_model.keras", custom_objects=custom_dict
    )
    print("✅ Model loaded successfully!")
except Exception as e:
    print(f"❌ Failed to load model: {e}")
    exit()

# 2. Setup Dataset
VAL_DIR = "data/validation"
IMG_SIZE = (224, 224)
BATCH_SIZE = 32

val_dataset = tf.keras.utils.image_dataset_from_directory(
    VAL_DIR, image_size=IMG_SIZE, batch_size=BATCH_SIZE, shuffle=False
)

# Note: If your model HAS a Lambda layer for preprocessing,
# you do NOT need to .map(preprocess_input) here!
# The model will do it automatically.

# 3. Run Evaluation
print("\n--- Starting Evaluation ---")
loss, accuracy = model.evaluate(val_dataset)

print(f"\n✅ Final Validation Accuracy: {accuracy * 100:.2f}%")
