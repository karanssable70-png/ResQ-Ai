# ResQ AI

ResQ AI is a hackathon-ready full-stack **AI Disaster Response Copilot** that triages emergency messages, recommends response resources, and maps nearby shelters.

## Tech Stack

- **Frontend:** Next.js + TypeScript + Tailwind + Leaflet
- **Backend:** FastAPI + Python
- **AI Logic:** Modular NLP heuristic classifier (transformer/Gemini-ready extension point)

## Project Structure

```text
resq-ai/
  frontend/
    app/
    components/
    lib/
    types/
    package.json
  backend/
    data/
    models/
    emergency_classifier.py
    resource_matcher.py
    geo_prioritizer.py
    main.py
    requirements.txt
  README.md
```

## Features Implemented

1. **Emergency Distress Analyzer**
   - Input distress text + incident coordinates
   - Returns:
     - `emergency_category` (flood/fire/medical/earthquake/storm)
     - `severity_level` (Critical/High/Medium/Low)
     - `priority_score` (0-100)

2. **Resource Recommendation Engine**
   - Dynamic recommendations from emergency type + severity
   - Includes urgency and estimated response times

3. **Shelter & Rescue Mapping**
   - Interactive Leaflet map
   - Displays nearest shelters with:
     - capacity
     - distance
     - ETA
     - geospatial prioritization score

4. **Explainable AI Output**
   - Shows explicit reasons and matched keywords behind classification
   - Includes risk summary for judges and responders

5. **Modern Dashboard UI**
   - Hero section
   - Distress analyzer panel
   - Severity cards
   - Recommendation cards
   - Map + live incident feed
   - Dark responsive design

6. **Stretch Features Included**
   - Live incident feed (real-world APIs + fallback)
   - Disaster heat risk meter
   - Basic emergency assistant prompt panel
   - Supports multilingual keyword hints in classifier rules
   - Judge-ready one-click demo scenario button
   - Optional Gemini AI classification mode with automatic fallback
   - Animated siren alert banner
   - Crisis timeline panel
   - Voice-to-text distress input

## Backend API

Base URL: `http://localhost:8000`

- `POST /analyze`
  - Request:
    ```json
    {
      "message": "Family trapped on rooftop after flood",
      "latitude": 19.076,
      "longitude": 72.8777
    }
    ```
  - Response: analysis + resources + nearby shelters

- `GET /shelters?latitude=19.076&longitude=72.8777&emergency_type=flood`
- `GET /resources?emergency_type=fire&severity=Critical`
- `GET /incidents`
- `GET /health`

## Local Setup

### 1) Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### 2) Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open: `http://localhost:3000`

## Demo Inputs (for judges)

- `Family trapped on rooftop after flood near river bridge`
- `Wildfire approaching residential area with heavy smoke`
- `Building collapsed after earthquake and multiple injured`
- `Elderly patient unconscious after severe storm`

Use coordinates around:
- Latitude: `19.0760`
- Longitude: `72.8777`

## Notes

- Designed for **hackathon demo speed and impact**.
- AI classification is deterministic and explainable.
- You can replace `emergency_classifier.py` with Sentence Transformers or Gemini later without changing API contracts.

## Gemini Mode (Optional)

If you want LLM-powered classification:

```bash
cd backend
cp .env.example .env
# add GEMINI_API_KEY in .env
```

Frontend analyzer has an **AI mode selector**:
- `auto`: uses Gemini if key exists, else heuristic
- `heuristic`: always local/offline
- `gemini`: attempts Gemini first, then safe fallback

Gemini is implemented with a **true LLM SDK path** (`google-generativeai`) and a direct HTTP fallback path for resiliency.

## Real Incident Feed Sources

`GET /incidents` now supports:
- `source=real` (default): USGS earthquakes + NASA EONET wildfires
- `source=hybrid`: real feeds + local demo entries
- `source=demo`: local static sample data only

If upstream APIs are unavailable, backend automatically falls back to demo incidents.
