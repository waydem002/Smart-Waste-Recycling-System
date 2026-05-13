import splitfolders
import os
import shutil

# 1. Define paths
input_folder = "data/raw/garbage_classification" # Verify this path exists!
output_folder = "data"

# 2. Delete old broken splits to start fresh
for folder in ["train", "validation", "test"]:
    path = os.path.join(output_folder, folder)
    if os.path.exists(path):
        shutil.rmtree(path)

# 3. Run split (This forces the names 'train', 'val', 'test')
splitfolders.ratio(input_folder, output=output_folder, seed=42, ratio=(.8, .1, .1))

# 4. Rename 'val' to 'validation' to match your training script
if os.path.exists("data/val"):
    os.rename("data/val", "data/validation")
    print("✅ Successfully split data and renamed 'val' to 'validation'")