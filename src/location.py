from pathlib import Path


GERMAN_STATES = {
    "BW": "Baden-Württemberg",
    "BY": "Bayern",
    "BE": "Berlin",
    "BB": "Brandenburg",
    "HB": "Bremen",
    "HH": "Hamburg",
    "HE": "Hessen",
    "MV": "Mecklenburg-Vorpommern",
    "NI": "Niedersachsen",
    "NW": "Nordrhein-Westfalen",
    "RP": "Rheinland-Pfalz",
    "SL": "Saarland",
    "SN": "Sachsen",
    "ST": "Sachsen-Anhalt",
    "SH": "Schleswig-Holstein",
    "TH": "Thüringen",
}


def classify_document_scope(source):
    source_name = Path(source).name
    if source_name in {
        "Flyer-Abfall-ABC.pdf",
        "7.1.5-abfallsatzung-2023-12.pdf",
    }:
        return {
            "scope_type": "municipality",
            "municipality": "Speyer",
            "state_code": "RP",
        }
    return {
        "scope_type": "national",
        "municipality": None,
        "state_code": None,
    }


def normalize_location(location):
    if not isinstance(location, dict):
        return {"state_code": None, "state_name": "Deutschland", "municipality": None}

    state_code = str(location.get("state_code") or "").upper()
    if state_code not in GERMAN_STATES:
        return {"state_code": None, "state_name": "Deutschland", "municipality": None}

    municipality = str(location.get("municipality") or "").strip() or None
    return {
        "state_code": state_code,
        "state_name": GERMAN_STATES[state_code],
        "municipality": municipality,
    }


def location_prompt(location):
    if location.get("state_code"):
        municipality = location.get("municipality")
        municipality_context = f" and municipality {municipality}" if municipality else ""
        return (
            f"The user selected the German state {location['state_name']} "
            f"({location['state_code']}){municipality_context}. Use matching regional sources when available. "
            "If no regional source is available, state that the answer uses Germany-wide guidance."
        )
    return "No German state was selected. Use the existing Germany-wide guidance."
