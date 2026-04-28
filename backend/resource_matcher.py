from typing import Dict, List


RESOURCE_TEMPLATES: Dict[str, List[Dict[str, str]]] = {
    "flood": [
        {"id": "r-f-1", "title": "Boat Rescue Teams", "unit_type": "Water Rescue"},
        {"id": "r-f-2", "title": "Temporary Shelter Access", "unit_type": "Shelter Ops"},
        {"id": "r-f-3", "title": "Medical Responders", "unit_type": "Medical"},
    ],
    "fire": [
        {"id": "r-fi-1", "title": "Fire Station Dispatch", "unit_type": "Fire Brigade"},
        {"id": "r-fi-2", "title": "Ambulance Support", "unit_type": "Medical"},
        {"id": "r-fi-3", "title": "Evacuation Route Management", "unit_type": "Traffic Control"},
    ],
    "earthquake": [
        {"id": "r-e-1", "title": "Urban Search & Rescue", "unit_type": "USAR"},
        {"id": "r-e-2", "title": "Field Trauma Unit", "unit_type": "Medical"},
        {"id": "r-e-3", "title": "Structural Safety Team", "unit_type": "Engineering"},
    ],
    "medical": [
        {"id": "r-m-1", "title": "Advanced Life Support Ambulance", "unit_type": "Medical"},
        {"id": "r-m-2", "title": "Triage Support Team", "unit_type": "Medical"},
        {"id": "r-m-3", "title": "Nearest Hospital Notification", "unit_type": "Hospital Network"},
    ],
    "storm": [
        {"id": "r-s-1", "title": "Rapid Evacuation Team", "unit_type": "Evacuation"},
        {"id": "r-s-2", "title": "Power Restoration Crew", "unit_type": "Utilities"},
        {"id": "r-s-3", "title": "Mobile Medical Unit", "unit_type": "Medical"},
    ],
}


def recommend_resources(emergency_type: str, severity: str) -> List[Dict[str, str]]:
    templates = RESOURCE_TEMPLATES.get(emergency_type, RESOURCE_TEMPLATES["medical"])
    urgency = severity.lower()
    eta_by_severity = {"critical": 8, "high": 14, "medium": 22, "low": 35}

    recommendations = []
    for idx, item in enumerate(templates):
        recommendations.append(
            {
                **item,
                "rationale": f"Best matched for {emergency_type} incidents at {severity} severity.",
                "urgency": severity,
                "eta_minutes": eta_by_severity.get(urgency, 25) + (idx * 5),
            }
        )

    return recommendations
