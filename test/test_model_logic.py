import pytest
import numpy as np
# Import the constants from your actual script
from src.waste_classifier import CLASS_NAMES, BIN_MAP

def test_class_names_count():
    """Ensure we always have our 10 established classes"""
    assert len(CLASS_NAMES) == 10
    assert "plastic" in CLASS_NAMES
    assert "biological" in CLASS_NAMES

def test_bin_map_coverage():
    """Ensure every class has a corresponding bin instruction"""
    for class_name in CLASS_NAMES:
        assert class_name in BIN_MAP, f"Missing bin mapping for {class_name}"

def test_bin_map_formatting():
    """Check if the bin instructions contain the required emojis/text[cite: 1]"""
    assert "🟡" in BIN_MAP["plastic"]
    assert "🟤" in BIN_MAP["biological"]
    assert "🔵" in BIN_MAP["paper"]

def test_prediction_logic_alignment():
    """Test if dummy data indices match the expected string labels[cite: 1]"""
    # Simulate a model output where index 7 (plastic) is the winner
    mock_predictions = np.zeros(10)
    mock_predictions[7] = 0.99 
    
    predicted_class = CLASS_NAMES[np.argmax(mock_predictions)]
    assert predicted_class == "plastic"
    assert "Gelbe Tonne" in BIN_MAP[predicted_class]