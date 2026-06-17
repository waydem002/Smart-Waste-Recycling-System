# train_yolo.py
import os
from ultralytics import YOLO

def main():
    print("🚀 Initializing training pipeline on your dataset...")
    
    # 1. Load the lightweight, high-speed yolo8n architecture
    model = YOLO("yolov8n.pt") 
    
    # 2. 🎯 Define your dataset path configuration
    # This automatically builds a data configuration pointing to your existing folders
    yaml_content = f"""
    path: {os.path.abspath('data')} # Points directly to your root data folder
    train: train
    val: validation

    names:
      0: battery
      1: biological
      2: cardboard
      3: clothes
      4: glass
      5: metal
      6: paper
      7: plastic
      8: shoes
      9: trash
    """
    
    with open("waste_data.yaml", "w") as f:
        f.write(yaml_content)
        
    print("📝 YOLO data configuration manifest generated.")
    
    # 3. Fire up the training process
    print("🔥 Starting training loop...")
    model.train(
        data="waste_data.yaml",
        epochs=30,
        imgsz=224,
        batch=32,
        device="cpu"  # Change to '0' or 'cuda' if running on a dedicated GPU
    )
    
    print("\n✅ Training Complete!")
    print("Your high-accuracy weights have been generated inside: runs/detect/train/weights/best.pt")

if __name__ == "__main__":
    main()