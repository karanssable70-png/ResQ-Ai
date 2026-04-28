from dataclasses import dataclass
import json
import os
from typing import Dict, List, Tuple
from urllib import error, request
try:
    import google.generativeai as genai
    GEMINI_SDK_AVAILABLE = True
except Exception:
    genai = None
    GEMINI_SDK_AVAILABLE = False


@dataclass
class ClassificationOutput:
    category: str
    severity: str
    priority_score: int
    reasons: List[str]
    matched_keywords: List[str]
    model_used: str


KEYWORD_RULES: Dict[str, List[str]] = {
    "flood": ["flood", "flooding", "water", "drowning", "monsoon", "inundation", "inondacion"],
    "fire": ["fire", "wildfire", "smoke", "burning", "flames", "incendio"],
    "medical": ["injury", "bleeding", "unconscious", "medical", "ambulance", "heart", "fracture"],
    "earthquake": ["earthquake", "aftershock", "collapse", "tremor", "seismic", "terremoto"],
    "storm": ["storm", "cyclone", "hurricane", "lightning", "wind", "typhoon"],
}

SEVERITY_MARKERS = {
    "critical": [
        "trapped",
        "cannot breathe",
        "collapsed",
        "children",
        "elderly",
        "pregnant",
        "rooftop",
        "rising water",
    ],
    "high": ["urgent", "spreading", "heavy smoke", "severe", "multiple people", "injured"],
    "medium": ["help needed", "power outage", "blocked road", "stuck"],
    "low": ["advisory", "minor", "small leak", "monitoring"],
}


def _normalize_message(message: str) -> str:
    return message.lower().strip()


def _score_categories(text: str) -> Tuple[str, List[str]]:
    scores: Dict[str, int] = {k: 0 for k in KEYWORD_RULES}
    matched_keywords: List[str] = []

    for category, words in KEYWORD_RULES.items():
        for word in words:
            if word in text:
                scores[category] += 20
                matched_keywords.append(word)

    best_category = max(scores, key=scores.get)
    if scores[best_category] == 0:
        best_category = "medical"

    return best_category, sorted(set(matched_keywords))


def _score_severity(text: str) -> Tuple[str, int, List[str]]:
    score = 20
    reasons: List[str] = []

    for marker in SEVERITY_MARKERS["critical"]:
        if marker in text:
            score += 18
            reasons.append(f"Contains high-risk indicator: '{marker}'")

    for marker in SEVERITY_MARKERS["high"]:
        if marker in text:
            score += 12
            reasons.append(f"Contains escalation wording: '{marker}'")

    for marker in SEVERITY_MARKERS["medium"]:
        if marker in text:
            score += 6
            reasons.append(f"Contains urgency cue: '{marker}'")

    for marker in SEVERITY_MARKERS["low"]:
        if marker in text:
            score -= 4
            reasons.append(f"Contains lower-risk cue: '{marker}'")

    score = max(0, min(100, score))

    if score >= 80:
        return "Critical", score, reasons
    if score >= 60:
        return "High", score, reasons
    if score >= 40:
        return "Medium", score, reasons
    return "Low", score, reasons


def classify_emergency(message: str) -> ClassificationOutput:
    text = _normalize_message(message)
    category, matched_keywords = _score_categories(text)
    severity, severity_score, reasons = _score_severity(text)

    category_boost = 0
    if category in {"flood", "fire", "earthquake"}:
        category_boost = 8
        reasons.append(f"Detected primary hazard category: {category}")
    elif category == "storm":
        category_boost = 5
        reasons.append("Detected weather hazard indicators")
    else:
        category_boost = 4
        reasons.append("Detected medical emergency signals")

    priority_score = max(0, min(100, severity_score + category_boost))

    return ClassificationOutput(
        category=category,
        severity=severity,
        priority_score=priority_score,
        reasons=reasons[:5] if reasons else ["Distress wording indicates potential risk."],
        matched_keywords=matched_keywords[:8],
        model_used="heuristic",
    )


def classify_emergency_with_mode(message: str, mode: str = "auto") -> ClassificationOutput:
    if mode not in {"auto", "heuristic", "gemini"}:
        mode = "auto"

    if mode == "heuristic":
        return classify_emergency(message)

    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    if mode == "gemini" and not gemini_key:
        fallback = classify_emergency(message)
        fallback.reasons.insert(0, "Gemini mode requested but API key is missing; fallback to heuristic.")
        return fallback

    gemini_error = ""
    if mode in {"auto", "gemini"} and gemini_key:
        gemini_result, gemini_error = _classify_with_gemini(message, gemini_key)
        if gemini_result:
            return gemini_result

    fallback = classify_emergency(message)
    fallback.model_used = "heuristic-fallback"
    if mode in {"auto", "gemini"}:
        detail = gemini_error or "Gemini request failed for unknown reason."
        fallback.reasons.insert(0, f"Gemini unavailable; fallback to heuristic. Reason: {detail}")
    return fallback


def _classify_with_gemini(message: str, api_key: str) -> Tuple[ClassificationOutput | None, str]:
    sdk_result, sdk_error = _classify_with_gemini_sdk(message, api_key)
    if sdk_result:
        return sdk_result, ""

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        "gemini-1.5-flash:generateContent?key="
        f"{api_key}"
    )
    schema_instruction = (
        "Classify this distress message and ONLY return compact JSON with keys: "
        "category (flood|fire|medical|earthquake|storm), severity (Critical|High|Medium|Low), "
        "priority_score (0-100 integer), reasons (array of strings max 4), matched_keywords (array of strings max 8). "
        f"Message: {message}"
    )
    body = {
        "contents": [{"parts": [{"text": schema_instruction}]}],
        "generationConfig": {"temperature": 0.1, "responseMimeType": "application/json"},
    }

    req = request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with request.urlopen(req, timeout=7) as response:
            raw = json.loads(response.read().decode("utf-8"))
    except (error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        return None, f"http-api-error: {exc}"

    try:
        text = raw["candidates"][0]["content"]["parts"][0]["text"]
        parsed = json.loads(text)
        return ClassificationOutput(
            category=parsed.get("category", "medical"),
            severity=parsed.get("severity", "Medium"),
            priority_score=int(max(0, min(100, parsed.get("priority_score", 55)))),
            reasons=(parsed.get("reasons") or ["Model detected emergency risk factors."])[:5],
            matched_keywords=(parsed.get("matched_keywords") or [])[:8],
            model_used="gemini",
        ), ""
    except (KeyError, TypeError, ValueError, json.JSONDecodeError) as exc:
        return None, f"http-parse-error: {exc}; sdk-error: {sdk_error}"


def _classify_with_gemini_sdk(message: str, api_key: str) -> Tuple[ClassificationOutput | None, str]:
    if not GEMINI_SDK_AVAILABLE:
        return None, "google-generativeai package not installed in active environment"
    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")
        prompt = (
            "Classify this distress message and ONLY return compact JSON with keys: "
            "category (flood|fire|medical|earthquake|storm), severity (Critical|High|Medium|Low), "
            "priority_score (0-100 integer), reasons (array of strings max 4), matched_keywords (array of strings max 8). "
            f"Message: {message}"
        )
        response = model.generate_content(
            prompt,
            generation_config={"temperature": 0.1, "response_mime_type": "application/json"},
        )
        parsed = json.loads(response.text)
        return ClassificationOutput(
            category=parsed.get("category", "medical"),
            severity=parsed.get("severity", "Medium"),
            priority_score=int(max(0, min(100, parsed.get("priority_score", 55)))),
            reasons=(parsed.get("reasons") or ["Model detected emergency risk factors."])[:5],
            matched_keywords=(parsed.get("matched_keywords") or [])[:8],
            model_used="gemini-llm",
        ), ""
    except Exception as exc:
        return None, f"sdk-error: {exc}"
