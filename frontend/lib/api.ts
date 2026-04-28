import { AnalyzeResponse, Incident, Resource, Shelter } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export async function analyzeEmergency(payload: {
  message: string;
  latitude: number;
  longitude: number;
  mode?: "auto" | "heuristic" | "gemini";
}): Promise<AnalyzeResponse> {
  const mode = payload.mode || "auto";
  const res = await fetch(`${API_BASE}/analyze/${mode}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: payload.message,
      latitude: payload.latitude,
      longitude: payload.longitude
    })
  });
  if (!res.ok) {
    throw new Error("Failed to analyze emergency.");
  }
  return res.json();
}

export async function fetchShelters(latitude: number, longitude: number, emergencyType = "flood"): Promise<Shelter[]> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    emergency_type: emergencyType
  });
  const res = await fetch(`${API_BASE}/shelters?${params}`);
  if (!res.ok) {
    throw new Error("Failed to fetch shelters.");
  }
  return res.json();
}

export async function fetchResources(emergencyType = "medical", severity = "Medium"): Promise<Resource[]> {
  const params = new URLSearchParams({
    emergency_type: emergencyType,
    severity
  });
  const res = await fetch(`${API_BASE}/resources?${params}`);
  if (!res.ok) {
    throw new Error("Failed to fetch resources.");
  }
  return res.json();
}

export async function fetchIncidents(source: "real" | "demo" | "hybrid" = "real"): Promise<Incident[]> {
  const res = await fetch(`${API_BASE}/incidents?source=${source}`);
  if (!res.ok) {
    throw new Error("Failed to fetch incidents.");
  }
  return res.json();
}
