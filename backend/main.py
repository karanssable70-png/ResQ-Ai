import json
from pathlib import Path
from typing import List

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from emergency_classifier import classify_emergency_with_mode
from geo_prioritizer import get_prioritized_shelters
from models.schemas import AnalyzeRequest, AnalyzeResponse, ResourceRecommendation, ShelterResponse
from real_incident_feed import get_live_incidents
from resource_matcher import recommend_resources

app = FastAPI(title="ResQ AI API", version="1.0.0")
load_dotenv()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze_distress(payload: AnalyzeRequest):
    classification = classify_emergency_with_mode(payload.message, mode="auto")
    resources = recommend_resources(classification.category, classification.severity)
    shelters = get_prioritized_shelters(payload.latitude, payload.longitude, classification.category, top_n=4)

    return {
        "analysis": {
            "emergency_category": classification.category,
            "severity_level": classification.severity,
            "priority_score": classification.priority_score,
            "model_used": classification.model_used,
            "explainability": {
                "summary": f"{classification.severity} risk: message indicates {classification.category} emergency patterns.",
                "reasons": classification.reasons,
                "matched_keywords": classification.matched_keywords,
            },
        },
        "resources": resources,
        "nearby_shelters": shelters,
    }


@app.post("/analyze/{mode}", response_model=AnalyzeResponse)
def analyze_distress_mode(payload: AnalyzeRequest, mode: str):
    classification = classify_emergency_with_mode(payload.message, mode=mode)
    resources = recommend_resources(classification.category, classification.severity)
    shelters = get_prioritized_shelters(payload.latitude, payload.longitude, classification.category, top_n=4)
    return {
        "analysis": {
            "emergency_category": classification.category,
            "severity_level": classification.severity,
            "priority_score": classification.priority_score,
            "model_used": classification.model_used,
            "explainability": {
                "summary": f"{classification.severity} risk: message indicates {classification.category} emergency patterns.",
                "reasons": classification.reasons,
                "matched_keywords": classification.matched_keywords,
            },
        },
        "resources": resources,
        "nearby_shelters": shelters,
    }


@app.get("/shelters", response_model=List[ShelterResponse])
def shelters(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    emergency_type: str = Query("flood"),
):
    return get_prioritized_shelters(latitude, longitude, emergency_type, top_n=8)


@app.get("/resources", response_model=List[ResourceRecommendation])
def resources(emergency_type: str = Query("medical"), severity: str = Query("Medium")):
    return recommend_resources(emergency_type, severity)


@app.get("/incidents")
def incidents(source: str = Query("real")):
    if source == "demo":
        incidents_path = Path(__file__).parent / "data" / "incidents.json"
        with incidents_path.open("r", encoding="utf-8") as file:
            return json.load(file)

    incidents_path = Path(__file__).parent / "data" / "incidents.json"
    if source == "hybrid":
        with incidents_path.open("r", encoding="utf-8") as file:
            demo = json.load(file)
        live = get_live_incidents()
        return (live + demo)[:12]

    return get_live_incidents()
