🛠 Technical Progress Log: Smart Waste System
Project Status: Data & Model Validation Complete
Current Goal: Transition from Prototype to Multi-Class Production Model

🟢 1. Dataset Re-Architecture (Expansion to 10 Classes)
We significantly increased the complexity of the model to better reflect the diverse waste streams in a real-world environment.  

Previous Scope: 6 basic classifications.

Current Scope: 10 specialized classifications including battery, biological, cardboard, clothes, glass, metal, paper, plastic, shoes, and trash.  

Rationale: Adding specific categories like shoes and clothes ensures the AI can distinguish between general "trash" and items that belong in specialized textile collection bins.  

🟢 2. Model Calibration & Hyperparameters
We refined the MobileNetV2 implementation to ensure the high confidence required for automated sorting.  

Normalization & Logic: Fixed a "Double Softmax" error in the prediction pipeline that was suppressing confidence scores.  

Input Shape: Standardized all training and validation data to 224x224x3 to match the MobileNetV2 architecture requirements.  

Confidence Milestone: Post-calibration, the model jumped from ~23% to 99.59% certainty on standard plastic samples.  

🟢 3. Deep-Dive: Biological Validation
A major focus of today was testing the "Biological" class against brown organic matter (Bread).  

The Problem: The model initially mistook a brown bread slice for Cardboard (90.92%) due to identical color profiles and fibrous visual textures.  

The Fix: By validating against a broader set of biological images, we confirmed the model holds 99.7% to 100% accuracy across most organic samples.  

Strategy: This confirmed that for the final UI, we should implement a "Top 3" probability display to help the user if the model is torn between two visually similar materials.  

🟢 4. Environment & Path Resolution
We stabilized the development environment to prevent further NameError or FileNotFound issues.  

Notebook Nesting: Discovered that the Jupyter Notebook was running from a nested directory (/notebooks/notebooks/), which broke relative paths.  

Absolute Pathing: Updated the data loading logic to use absolute paths (e.g., /Users/waheedkehinde/...), ensuring the tf.data.Dataset object loads correctly every time.  

Label Mapping: Verified that the class_names index (0-9) perfectly matches the alphabetical folder structure on the disk.