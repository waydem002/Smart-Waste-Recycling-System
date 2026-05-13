import os

# Define the 10 target categories
categories = [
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

# Define the splits
splits = ["train", "validation", "test"]


def setup_folders(base_path="data"):
    for split in splits:
        for category in categories:
            folder_path = os.path.join(base_path, split, category)
            if not os.path.exists(folder_path):
                os.makedirs(folder_path, exist_ok=True)
                print(f"✅ Created: {folder_path}")
            else:
                print(f"ℹ️ Exists:  {folder_path}")


if __name__ == "__main__":
    setup_folders()
    print("\n🚀 All folders are ready!")
