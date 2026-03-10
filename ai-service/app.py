from fastapi import FastAPI
from pydantic import BaseModel
import joblib, os
from langdetect import detect

MODEL_PATH = "model/model.pkl"

DEPT_MAP = {
    "Road": "Road Department",
    "Water": "Water Department",
    "Electricity": "Electricity (EB)",
    "Sanitation": "Sanitation",
    "Streetlight": "Streetlight",
    "Drainage": "Drainage"
}

# ---------------- PRIORITY RULES ----------------
HIGH_KW = ["leak", "sparking", "accident", "overflow", "fire", "danger", "urgent", "blocked", "sewage"]
MED_KW  = ["not working", "no water", "power cut", "flickering", "bad smell", "shutdown"]

TA_HIGH = ["ஆபத்து", "லீக்", "அடைப்பு", "வழிகிறது", "ஒழுக", "வெளியேறும்"]
TE_HIGH = ["ప్రమాద", "లీక్", "బ్లాక్", "ఓవర్‌ఫ్లో"]

# ---------------- KEYWORD RULES FOR CATEGORY (IMPORTANT) ----------------
KEYWORD_RULES = {
    "Water": [
        "water", "leak", "leakage", "supply", "pipeline", "tap", "drinking",
        "தண்ணீர்", "నీరు", "లీక్"
    ],
    "Electricity": [
        "electric", "power", "current", "eb", "shock", "sparking", "wire", "shutdown",
        "மின்சாரம்", "కరెంట్"
    ],
    "Road": [
        "road", "pothole", "accident", "crack", "damaged",
        "சாலை", "గుంత", "రోడ్డు"
    ],
    "Sanitation": [
        "garbage", "waste", "trash", "smell", "dirty", "sanitation", "overflow",
        "குப்பை", "కచ్ఛరా"
    ],
    "Streetlight": [
        "streetlight", "light", "lamp", "flicker", "bulb",
        "தெருவிளக்கு", "వీధిలైట్"
    ],
    "Drainage": [
        "drain", "drainage", "sewage", "blocked", "overflow",
        "ட்ரெயினேஜ்", "డ్రైనేజ్"
    ]
}

def rule_based_category(text: str):
    t = text.lower()
    for cat, kws in KEYWORD_RULES.items():
        for kw in kws:
            if kw.lower() in t:
                return cat
    return None

def mock_translate_to_en(text: str, lang: str) -> str:
    # MVP: keep as-is. You can integrate LibreTranslate/Google later.
    return text

def priority_rule(original: str) -> str:
    t = original.lower()
    score = 0
    for kw in HIGH_KW:
        if kw in t:
            score += 2
    for kw in MED_KW:
        if kw in t:
            score += 1

    for kw in TA_HIGH:
        if kw in original:
            score += 2
    for kw in TE_HIGH:
        if kw in original:
            score += 2

    if score >= 2:
        return "High"
    if score == 1:
        return "Medium"
    return "Low"

class PredictIn(BaseModel):
    text: str

class PredictOut(BaseModel):
    detectedLanguage: str
    translatedText: str
    category: str
    department: str
    priority: str
    confidence: float

app = FastAPI(title="AI Grievance Classifier")

model = None
if os.path.exists(MODEL_PATH):
    model = joblib.load(MODEL_PATH)

@app.get("/health")
def health():
    return {"ok": True, "modelLoaded": model is not None}

@app.post("/predict", response_model=PredictOut)
def predict(payload: PredictIn):
    global model
    if model is None:
        raise RuntimeError("Model not found. Run train.py first.")

    text = payload.text.strip()

    try:
        lang = detect(text)
    except:
        lang = "en"

    translated = mock_translate_to_en(text, lang)

    # 1) RULE-BASED FIRST (for correct results)
    cat_rule = rule_based_category(text)

    if cat_rule:
        category = cat_rule
        confidence = 0.95
    else:
        # 2) FALLBACK TO ML
        proba = model.predict_proba([translated])[0]
        idx = int(proba.argmax())
        category = model.classes_[idx]
        confidence = float(proba[idx])

    dept = DEPT_MAP.get(category, "General")
    pr = priority_rule(text)

    return {
        "detectedLanguage": lang,
        "translatedText": translated,
        "category": category,
        "department": dept,
        "priority": pr,
        "confidence": confidence
    }