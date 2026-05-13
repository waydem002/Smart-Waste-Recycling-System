import os
import subprocess
import sys


def run_step(command, description):
    print(f"--- {description} ---")
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode == 0:
        print("✅ Success")
    else:
        print(f"❌ Issues found:\n{result.stdout}{result.stderr}")
    return result.returncode


def check_dataset_integrity():
    """MLOps Skill: Data Validation Gate"""
    print("--- Checking Dataset Integrity ---")
    expected_classes = [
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
    path = "data/raw/garbage_classification"

    if not os.path.exists(path):
        print(f"⚠️ Warning: Dataset path {path} not found.")
        return 1

    found_classes = sorted(os.listdir(path))
    missing = [c for c in expected_classes if c not in found_classes]

    if missing:
        print(f"❌ Missing Class Folders: {missing}")
        return 1
    print(f"✅ All 10 classes present in {path}")
    return 0


def main():
    # 1. Organize Imports
    run_step(["isort", "."], "Organizing Imports (isort)")

    # 2. Format Code
    run_step(["black", "."], "Formatting Code (black)")

    # 3. Lint for Errors
    # We ignore E501 (line length) because Black handles that
    run_step(["flake8", ".", "--ignore=E501"], "Linting for Bugs (flake8)")

    # 4. Custom Data Gate
    check_dataset_integrity()


if __name__ == "__main__":
    main()
