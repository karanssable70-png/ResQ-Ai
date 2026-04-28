import json
import math
from pathlib import Path
from typing import Dict, List


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    earth_radius_km = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return earth_radius_km * c


def _load_shelters() -> List[Dict]:
    data_path = Path(__file__).parent / "data" / "shelters.json"
    with data_path.open("r", encoding="utf-8") as file:
        return json.load(file)


def get_prioritized_shelters(
    incident_lat: float,
    incident_lon: float,
    emergency_type: str,
    top_n: int = 5,
) -> List[Dict]:
    shelters = _load_shelters()
    enriched: List[Dict] = []

    for shelter in shelters:
        distance = _haversine_km(incident_lat, incident_lon, shelter["latitude"], shelter["longitude"])
        availability = max(0.0, 1 - (shelter["occupancy"] / shelter["capacity"]))
        type_bonus = 0.25 if emergency_type in shelter["supported_emergencies"] else 0.0

        prioritization_score = (1 / (distance + 0.5)) + availability + type_bonus
        eta_minutes = max(4, int(distance / 0.55))

        enriched.append(
            {
                **shelter,
                "distance_km": round(distance, 2),
                "eta_minutes": eta_minutes,
                "availability_score": round(prioritization_score, 3),
            }
        )

    enriched.sort(key=lambda item: item["availability_score"], reverse=True)
    return enriched[:top_n]
