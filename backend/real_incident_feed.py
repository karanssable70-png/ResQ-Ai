import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List
from urllib import error, parse, request


def _safe_get_json(url: str) -> Dict | None:
    req = request.Request(url, headers={"User-Agent": "ResQ-AI/1.0"})
    try:
        with request.urlopen(req, timeout=8) as response:
            return json.loads(response.read().decode("utf-8"))
    except (error.URLError, TimeoutError, json.JSONDecodeError):
        return None


def _load_demo_incidents() -> List[Dict]:
    path = Path(__file__).parent / "data" / "incidents.json"
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def _severity_for_magnitude(mag: float) -> str:
    if mag >= 6:
        return "Critical"
    if mag >= 5:
        return "High"
    if mag >= 4:
        return "Medium"
    return "Low"


def _from_usgs_earthquakes(limit: int = 8) -> List[Dict]:
    # Public, real-time earthquake feed (past hour)
    url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson"
    payload = _safe_get_json(url)
    if not payload:
        return []

    incidents: List[Dict] = []
    for item in payload.get("features", [])[:limit]:
        geometry = item.get("geometry", {})
        coords = geometry.get("coordinates", [])
        props = item.get("properties", {})
        if len(coords) < 2:
            continue
        mag = float(props.get("mag") or 0.0)
        incidents.append(
            {
                "id": f"usgs-{item.get('id', 'unknown')}",
                "title": props.get("place", "Earthquake event"),
                "category": "earthquake",
                "severity": _severity_for_magnitude(mag),
                "latitude": float(coords[1]),
                "longitude": float(coords[0]),
                "timestamp": datetime.fromtimestamp(
                    int(props.get("time", 0)) / 1000,
                    tz=timezone.utc,
                ).isoformat(),
                "source": "USGS",
            }
        )
    return incidents


def _from_eonet_wildfires(limit: int = 6) -> List[Dict]:
    # NASA EONET events API for wildfire/natural hazards
    query = parse.urlencode({"status": "open", "limit": limit, "category": "wildfires"})
    url = f"https://eonet.gsfc.nasa.gov/api/v3/events?{query}"
    payload = _safe_get_json(url)
    if not payload:
        return []

    incidents: List[Dict] = []
    for event in payload.get("events", []):
        geometries = event.get("geometry", [])
        if not geometries:
            continue
        latest = geometries[-1]
        coords = latest.get("coordinates", [])
        if len(coords) < 2:
            continue
        incidents.append(
            {
                "id": f"eonet-{event.get('id', 'unknown')}",
                "title": event.get("title", "Wildfire event"),
                "category": "fire",
                "severity": "High",
                "latitude": float(coords[1]),
                "longitude": float(coords[0]),
                "timestamp": latest.get("date", datetime.now(timezone.utc).isoformat()),
                "source": "NASA EONET",
            }
        )
    return incidents


def get_live_incidents() -> List[Dict]:
    live = _from_usgs_earthquakes() + _from_eonet_wildfires()
    if live:
        return sorted(live, key=lambda x: x.get("timestamp", ""), reverse=True)[:12]

    demo = _load_demo_incidents()
    for item in demo:
        item["source"] = "Demo fallback"
    return demo
