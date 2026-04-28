from typing import List, Optional

from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    message: str = Field(..., min_length=5, description="Free-form distress text")
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)


class Explainability(BaseModel):
    summary: str
    reasons: List[str]
    matched_keywords: List[str]


class AnalysisResult(BaseModel):
    emergency_category: str
    severity_level: str
    priority_score: int = Field(..., ge=0, le=100)
    model_used: str
    explainability: Explainability


class ShelterResponse(BaseModel):
    id: str
    name: str
    latitude: float
    longitude: float
    capacity: int
    occupancy: int
    supported_emergencies: List[str]
    distance_km: float
    eta_minutes: int
    availability_score: float


class ResourceRecommendation(BaseModel):
    id: str
    title: str
    unit_type: str
    rationale: str
    urgency: str
    eta_minutes: Optional[int] = None


class AnalyzeResponse(BaseModel):
    analysis: AnalysisResult
    resources: List[ResourceRecommendation]
    nearby_shelters: List[ShelterResponse]
