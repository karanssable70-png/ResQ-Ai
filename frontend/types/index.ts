export type Analysis = {
  emergency_category: string;
  severity_level: "Critical" | "High" | "Medium" | "Low";
  priority_score: number;
  model_used: string;
  explainability: {
    summary: string;
    reasons: string[];
    matched_keywords: string[];
  };
};

export type Shelter = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  capacity: number;
  occupancy: number;
  supported_emergencies: string[];
  distance_km: number;
  eta_minutes: number;
  availability_score: number;
};

export type Resource = {
  id: string;
  title: string;
  unit_type: string;
  rationale: string;
  urgency: string;
  eta_minutes: number;
};

export type Incident = {
  id: string;
  title: string;
  category: string;
  severity: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  source?: string;
};

export type AnalyzeResponse = {
  analysis: Analysis;
  resources: Resource[];
  nearby_shelters: Shelter[];
};
