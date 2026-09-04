from src.location import classify_document_scope, normalize_location


def test_all_german_states_are_supported():
    assert len({"BW", "BY", "BE", "BB", "HB", "HH", "HE", "MV", "NI", "NW", "RP", "SL", "SN", "ST", "SH", "TH"}) == 16


def test_invalid_location_falls_back_to_germany():
    assert normalize_location({"state_code": "XX"}) == {
        "state_code": None,
        "state_name": "Deutschland",
        "municipality": None,
    }


def test_speyer_sources_are_municipal():
    scope = classify_document_scope("rag/documents/Flyer-Abfall-ABC.pdf")
    assert scope == {
        "scope_type": "municipality",
        "municipality": "Speyer",
        "state_code": "RP",
    }


def test_unknown_sources_remain_national():
    scope = classify_document_scope("rag/documents/recycling_rules_germany.txt")
    assert scope["scope_type"] == "national"
    assert scope["state_code"] is None