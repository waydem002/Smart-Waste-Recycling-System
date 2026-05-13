import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras import layers, models

def build_model(num_classes):
    """
    Builds a Transfer Learning model using MobileNetV2 base.
    
    Args:
        num_classes (int): Number of target categories (set to 10 for your new data).
    """
    
    # 1. Initialize Base Model
    # We keep weights="imagenet" to use the pre-trained knowledge
    base_model = MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights="imagenet"
    )

    # 2. Freeze the base model
    # This ensures we don't destroy the pre-trained weights during the first training phase
    base_model.trainable = False

    # 3. Define Architecture
    model = models.Sequential([
        # Explicitly define input shape to avoid build issues later
        layers.Input(shape=(224, 224, 3)),
        
        # Pre-trained base
        base_model,
        
        # Convert 2D features to 1D vector
        layers.GlobalAveragePooling2D(),
        
        # Fully connected layer for complexity
        layers.Dense(128, activation="relu"),
        
        # Dropout helps prevent overfitting (crucial since you have some class imbalance)
        layers.Dropout(0.3),
        
        # Output Layer: num_classes=10, activation='softmax' for multi-class probability
        layers.Dense(num_classes, activation="softmax")
    ])

    return model