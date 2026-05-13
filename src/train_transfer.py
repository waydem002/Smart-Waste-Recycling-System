import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint

# -------------------------
# Configuration
# -------------------------
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 30

# -------------------------
# Load Dataset
# -------------------------
# Note: image_dataset_from_directory automatically infers num_classes from your folders
train_ds = tf.keras.utils.image_dataset_from_directory(
    "data/train",
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    label_mode='int'
)

val_ds = tf.keras.utils.image_dataset_from_directory(
    "data/validation",
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    label_mode='int'
)

class_names = train_ds.class_names
num_classes = len(class_names)
print("Detected Classes (10):", class_names)

# -------------------------
# Performance Optimization
# -------------------------
AUTOTUNE = tf.data.AUTOTUNE
train_ds = train_ds.prefetch(buffer_size=AUTOTUNE)
val_ds = val_ds.prefetch(buffer_size=AUTOTUNE)

# -------------------------
# Class Weights (Handling Imbalance)
# -------------------------
# Weights calculated based on your specific counts:
# Trash (453 images) gets the highest priority (2.71)
# Clothes (1892 images) gets the lowest priority (0.65)
class_weight_dict = {
    0: 1.62,  # battery
    1: 1.75,  # biological
    2: 0.87,  # cardboard
    3: 0.65,  # clothes
    4: 0.71,  # glass
    5: 1.32,  # metal
    6: 0.92,  # paper
    7: 0.77,  # plastic
    8: 0.85,  # shoes
    9: 2.71   # trash
}

# -------------------------
# Data Augmentation
# -------------------------
data_augmentation = tf.keras.Sequential([
    layers.RandomFlip("horizontal"),
    layers.RandomRotation(0.1),
    layers.RandomZoom(0.1),
])

# -------------------------
# Transfer Learning Model
# -------------------------
base_model = tf.keras.applications.MobileNetV2(
    weights="imagenet",
    include_top=False,
    input_shape=(224, 224, 3)
)

base_model.trainable = False  # freeze pretrained layers

model = models.Sequential([
    # Required for MobileNetV2 input shape
    layers.Input(shape=(224, 224, 3)),
    
    data_augmentation,
    
    # Preprocessing: Scales pixels to [-1, 1] as required by MobileNetV2
    layers.Lambda(tf.keras.applications.mobilenet_v2.preprocess_input),
    
    base_model,
    layers.GlobalAveragePooling2D(),
    layers.Dense(128, activation="relu"),
    layers.Dropout(0.3),
    
    # Output layer set to 10 classes
    layers.Dense(num_classes, activation="softmax")
])

# -------------------------
# Compile Model
# -------------------------
model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

model.summary()

# -------------------------
# Callbacks
# -------------------------
early_stop = EarlyStopping(
    monitor="val_loss",
    patience=5,
    restore_best_weights=True
)

checkpoint = ModelCheckpoint(
    "models/best_transfer_model.keras",
    save_best_only=True
)

# -------------------------
# Train
# -------------------------
print(f"\n🚀 Starting training for {num_classes} classes...")

history = model.fit(
    train_ds,
    validation_data=val_ds,
    epochs=EPOCHS,
    class_weight=class_weight_dict,  # Applying the balance weights
    callbacks=[early_stop, checkpoint]
)

print("\n✅ Training Complete. Model saved to models/best_transfer_model.keras")