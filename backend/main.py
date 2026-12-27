"""
HirePulse AI — FastAPI Machine Learning Backend
Replaces Express/Node.js for standalone Python ML deployments.

Run locally:
  pip install -r backend/requirements.txt
  uvicorn backend.main:app --reload --port 8000

Interactive Swagger docs:
  http://localhost:8000/docs
"""

from __future__ import annotations

import base64
import csv
import io
import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

ROOT_DIR = Path(__file__).resolve().parent.parent
ML_DIR = ROOT_DIR / "ml"
DATA_DIR = ROOT_DIR / "data"
DIST_DIR = ROOT_DIR / "dist"

LEADS_CSV = DATA_DIR / "leads.csv"
SCREENINGS_CSV = DATA_DIR / "screening_logs.csv"
LEADS_HEADERS = ["Reference ID", "Submitted At", "Name", "Email", "Company", "Phone", "Plan"]
SCREENINGS_HEADERS = ["Run ID", "Screened At", "Job Title", "CV Count", "Strong Match", "Shortlist", "Top Score (%)"]

if str(ML_DIR) not in sys.path:
    sys.path.insert(0, str(ML_DIR))

from predict import detect_years, predict_cvs  # noqa: E402
from train_model import ARTIFACT_PATH, METRICS_PATH, main as train_model_main  # noqa: E402

RecommendationTier = Literal["Strong Match", "Shortlist", "Review", "Not Recommended"]

SKILL_TAXONOMY = [
    "react", "typescript", "javascript", "next.js", "node.js", "express", "python",
    "django", "flask", "fastapi", "java", "spring boot", "c#", ".net", "php", "laravel",
    "sql", "postgresql", "mysql", "mongodb", "redis", "graphql", "rest apis", "tailwind css",
    "html", "css", "bootstrap", "redux", "docker", "kubernetes", "aws", "azure", "gcp",
    "ci/cd", "git", "github actions", "jest", "playwright", "linux",
    "machine learning", "deep learning", "scikit-learn", "pandas", "numpy", "nlp",
    "tensorflow", "pytorch", "matplotlib", "power bi", "tableau", "data visualization",
    "feature engineering", "statistics", "excel", "advanced excel",
    "quickbooks", "sap", "xero", "tally", "ifrs", "tax compliance", "fbr", "vat",
    "bank reconciliation", "payroll", "financial reporting", "audit", "budgeting", "ap/ar",
    "team management", "english fluency", "kpi tracking", "night shift", "salesforce",
    "zendesk", "hubspot", "csat", "aht", "retention", "customer support", "cold calling",
    "seo", "google ads", "meta ads", "google analytics", "content marketing",
    "email marketing", "copywriting", "cro", "social media", "semrush",
    "recruitment", "ats", "onboarding", "employee relations", "hris", "interviewing",
    "compensation", "labor law", "sourcing", "talent acquisition",
    "procurement", "inventory management", "erp", "logistics", "customs",
    "vendor negotiation", "forecasting", "warehousing", "supply chain", "autocad",
    "figma", "wordpress", "photoshop", "illustrator",
]


def ensure_csv(file_path: Path, headers: list[str]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not file_path.exists():
        with file_path.open("w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(headers)


def sanitize_csv_cell(value: Any) -> str:
    raw = re.sub(r"\r?\n", " ", "" if value is None else str(value)).strip()
    if raw and raw[0] in ("=", "+", "-", "@", "\t", "\r"):
        return f"'{raw}"
    return raw


def append_csv_row(file_path: Path, headers: list[str], values: list[Any]) -> None:
    ensure_csv(file_path, headers)
    with file_path.open("a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([sanitize_csv_cell(v) for v in values])


def strip_rtf(text: str) -> str:
    cleaned = re.sub(r"\\par[d]?", "\n", text)
    cleaned = re.sub(r"\{\\[^{}]*\}", "", cleaned)
    cleaned = re.sub(r"\\[a-z]+-?\d*\s?", "", cleaned, flags=re.IGNORECASE)
    return re.sub(r"[{}]", "", cleaned).strip()


def extract_cv_text(file_name: str, text: str = "", data_b64: str | None = None, mime_type: str = "") -> str:
    lower = file_name.lower()
    mime = mime_type.lower()

    if data_b64 and (mime == "application/pdf" or lower.endswith(".pdf")):
        from pypdf import PdfReader

        raw_bytes = base64.b64decode(data_b64)
        reader = PdfReader(io.BytesIO(raw_bytes))
        return "\n".join(page.extract_text() or "" for page in reader.pages).strip()[:12000]

    if data_b64 and (
        lower.endswith(".docx")
        or mime == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ):
        from docx import Document

        raw_bytes = base64.b64decode(data_b64)
        doc = Document(io.BytesIO(raw_bytes))
        return "\n".join(p.text for p in doc.paragraphs).strip()[:12000]

    if data_b64 and lower.endswith(".doc"):
        raw_bytes = base64.b64decode(data_b64)
        ascii_text = raw_bytes.decode("latin-1", errors="ignore")
        runs = re.findall(r"[A-Za-z0-9@.,:;()/'\-+ ]{6,}", ascii_text)
        return re.sub(r"\s+", " ", " ".join(runs)).strip()[:8000]

    return (strip_rtf(text) if lower.endswith(".rtf") else text).strip()[:12000]


def extract_skills(text: str) -> list[str]:
    lower = text.lower()
    found: list[str] = []
    for skill in SKILL_TAXONOMY:
        pattern = rf"(^|[^a-z0-9]){re.escape(skill)}($|[^a-z0-9])"
        if re.search(pattern, lower, flags=re.IGNORECASE):
            found.append(skill.title())
    return list(dict.fromkeys(found))


def guess_name(cv_text: str, file_name: str) -> str:
    for line in cv_text.splitlines():
        stripped = line.strip()
        if 3 <= len(stripped) <= 60:
            candidate = re.split(r"[|•\-–]", stripped)[0].strip()
            if re.match(r"^[A-Za-z][A-Za-z .']{2,40}$", candidate):
                return candidate
    return re.sub(r"[_-]+", " ", re.sub(r"\.[^.]+$", "", file_name)).strip() or "Candidate"


def guess_location(cv_text: str) -> str:
    cities = [
        "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan",
        "Peshawar", "Quetta", "Sialkot", "Dubai", "Abu Dhabi", "Riyadh",
        "London", "Remote", "Pakistan", "USA", "UK",
    ]
    lower = cv_text.lower()
    for city in cities:
        if city.lower() in lower:
            return city
    return "Not specified"


def load_metrics_payload() -> dict[str, Any]:
    if not METRICS_PATH.exists():
        train_model_main()
    raw = json.loads(METRICS_PATH.read_text(encoding="utf-8"))
    best = raw["best_model"]
    best_stats = raw["model_comparison"][best]
    return {
        "algorithm": f"TF-IDF + {best} (scikit-learn)",
        "scoreRegressor": "Ridge Regression (L2)",
        "datasetPath": "ml/dataset.csv",
        "datasetSize": raw["dataset_size"],
        "trainSize": raw["train_size"],
        "testSize": raw["test_size"],
        "vocabularySize": 0,
        "testAccuracy": round(float(best_stats["test_accuracy"]) * 100, 1),
        "macroPrecision": round(float(best_stats["test_precision_macro"]) * 100, 1),
        "macroRecall": round(float(best_stats["test_recall_macro"]) * 100, 1),
        "macroF1": round(float(best_stats["test_f1_macro"]) * 100, 1),
        "regressorMae": float(raw["regressor_mae"]),
        "labels": raw["labels"],
        "confusionMatrix": raw["confusion_matrix"],
        "featureWeights": [],
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "modelComparison": raw["model_comparison"],
    }


app = FastAPI(
    title="HirePulse AI — FastAPI ML Backend",
    description="Local scikit-learn TF-IDF + Classification & Ridge Regression API for CV Shortlisting.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ParseJDRequest(BaseModel):
    jobDescription: str = Field(..., min_length=20, max_length=12000)


class IncomingCV(BaseModel):
    id: str
    fileName: str
    text: str = ""
    data: str | None = None
    mimeType: str = ""


class ScreenCVsRequest(BaseModel):
    jobTitle: str = "Target Role"
    jobDescription: str = Field(..., min_length=20, max_length=12000)
    requiredSkills: list[str] = Field(default_factory=list)
    minExperience: float = 0.0
    cvs: list[IncomingCV] = Field(..., min_length=1, max_length=15)


class InquiryRequest(BaseModel):
    name: str
    email: str
    company: str = ""
    phone: str = ""
    plan: str = "Free Trial (25 CVs)"


@app.on_event("startup")
def on_startup() -> None:
    ensure_csv(LEADS_CSV, LEADS_HEADERS)
    ensure_csv(SCREENINGS_CSV, SCREENINGS_HEADERS)
    if not ARTIFACT_PATH.exists() or not METRICS_PATH.exists():
        train_model_main()


@app.get("/health")
def health_check() -> dict[str, Any]:
    return {
        "status": "ok",
        "backend": "FastAPI + scikit-learn",
        "model_trained": ARTIFACT_PATH.exists(),
    }


@app.get("/api/ml/metrics")
def get_ml_metrics() -> dict[str, Any]:
    return load_metrics_payload()


@app.post("/api/ml/retrain")
def retrain_ml_model() -> dict[str, Any]:
    train_model_main()
    return {"ok": True, "metrics": load_metrics_payload()}


@app.post("/api/parse-jd")
def parse_jd(payload: ParseJDRequest) -> dict[str, Any]:
    text = payload.jobDescription
    title_match = re.search(
        r"(?:hiring|seeking|looking for|role|position|job title)\s*(?:an?|for|:|-)?\s*([A-Z][A-Za-z0-9 /+&\-]{3,48})",
        text,
        flags=re.IGNORECASE,
    )
    job_title = (
        re.sub(r"\b(?:with|who|to|for|in)\b.*$", "", title_match.group(1), flags=re.IGNORECASE).strip()
        if title_match
        else "Target Role"
    )
    exp_match = re.search(r"(\d+)\+?\s*(?:years?|yrs?)", text, flags=re.IGNORECASE)
    min_exp = min(20, int(exp_match.group(1))) if exp_match else 2
    skills = extract_skills(text)[:12]
    return {
        "jobTitle": job_title,
        "minYearsExperience": min_exp,
        "mustHaveSkills": skills,
        "niceToHaveSkills": [],
        "summary": f"Extracted {len(skills)} key skills and {min_exp}+ years target locally using FastAPI NLP rules.",
    }


@app.post("/api/screen-cvs")
def screen_cvs(payload: ScreenCVsRequest) -> dict[str, Any]:
    extracted_items: list[tuple[str, str]] = []
    text_by_name: dict[str, str] = {}
    id_by_name: dict[str, str] = {}

    for cv in payload.cvs:
        lower = cv.fileName.lower()
        if cv.mimeType.lower().startswith("image/") or re.search(r"\.(png|jpe?g|webp)$", lower):
            raise HTTPException(
                status_code=400,
                detail=f'Image CV "{cv.fileName}" requires OCR in offline ML mode. Please upload PDF, DOCX, DOC, TXT, MD, CSV, or RTF.',
            )
        try:
            content = extract_cv_text(cv.fileName, cv.text, cv.data, cv.mimeType)
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f'Could not parse "{cv.fileName}": {exc}') from exc

        if not content.strip():
            raise HTTPException(
                status_code=400,
                detail=f'Could not extract readable text from "{cv.fileName}". Please upload a text-based file or paste text.',
            )

        extracted_items.append((cv.fileName, content))
        text_by_name[cv.fileName] = content
        id_by_name[cv.fileName] = cv.id

    skills = [s.strip() for s in payload.requiredSkills if s.strip()] or extract_skills(payload.jobDescription)
    min_exp = payload.minExperience if payload.minExperience > 0 else 2.0

    ranked = predict_cvs(payload.jobTitle, payload.jobDescription, skills, min_exp, extracted_items)

    candidates: list[dict[str, Any]] = []
    for item in ranked:
        cv_text = text_by_name[item["file"]]
        years = float(item["detected_years"])
        score = round(item["match_score"])
        red_flags: list[str] = []
        if 0 < years < min_exp * 0.7:
            red_flags.append(f"Experience gap: ~{years} yrs detected vs. {min_exp}+ yrs target.")
        if len(skills) >= 3 and item["skill_overlap_pct"] < 35:
            red_flags.append(f"Low skill overlap ({len(item['matched_skills'])}/{len(skills)} matched).")

        questions: list[str] = []
        if item["missing_skills"]:
            missing_preview = " or ".join(item["missing_skills"][:2])
            questions.append(
                f"Your CV does not list {missing_preview}. Can you describe any experience or ramp-up plan?"
            )
        if item["matched_skills"]:
            questions.append(
                f"Walk us through a measurable result where you applied {item['matched_skills'][0]}."
            )
        else:
            questions.append(f"Which past project best demonstrates your fit for {payload.jobTitle}?")

        candidates.append({
            "id": id_by_name[item["file"]],
            "candidateName": guess_name(cv_text, item["file"]),
            "currentTitle": payload.jobTitle,
            "location": guess_location(cv_text),
            "yearsExperience": years,
            "matchScore": score,
            "recommendation": item["recommendation"],
            "matchedSkills": item["matched_skills"],
            "missingSkills": item["missing_skills"],
            "reasoning": (
                f"FastAPI scikit-learn model scored {score}% ({item['recommendation']}) with "
                f"{item['cosine_similarity']}% TF-IDF similarity, {item['skill_overlap_pct']}% skill overlap, "
                f"and {years} years detected experience."
            ),
            "redFlags": red_flags,
            "interviewQuestions": questions[:2],
            "cosineSimilarity": round(item["cosine_similarity"]),
            "skillOverlapPct": round(item["skill_overlap_pct"]),
            "classProbabilities": {k: round(v) for k, v in item["probabilities"].items()},
        })

    run_id = f"RUN-{int(time.time() * 1000):X}"
    screened_at = datetime.now(timezone.utc).isoformat()
    strong_count = sum(1 for c in candidates if c["recommendation"] == "Strong Match")
    shortlist_count = sum(1 for c in candidates if c["recommendation"] == "Shortlist")
    top_score = candidates[0]["matchScore"] if candidates else 0

    append_csv_row(
        SCREENINGS_CSV,
        SCREENINGS_HEADERS,
        [run_id, screened_at, payload.jobTitle[:120], len(candidates), strong_count, shortlist_count, top_score],
    )

    metrics = load_metrics_payload()
    return {
        "runId": run_id,
        "roleSummary": f"Evaluated via FastAPI ({metrics['algorithm']}) with {metrics['testAccuracy']}% test accuracy.",
        "extractedKeySkills": skills,
        "candidates": candidates,
        "screenedAt": screened_at,
        "modelMetrics": metrics,
    }


@app.post("/api/inquiry")
def submit_inquiry(payload: InquiryRequest) -> dict[str, Any]:
    if not payload.name.strip() or "@" not in payload.email:
        raise HTTPException(status_code=400, detail="Please provide your name and a valid work email address.")

    ref_id = f"HP-{int(time.time() * 1000):X}"
    submitted_at = datetime.now(timezone.utc).isoformat()
    append_csv_row(
        LEADS_CSV,
        LEADS_HEADERS,
        [
            ref_id,
            submitted_at,
            payload.name.strip()[:120],
            payload.email.strip()[:160],
            payload.company.strip()[:120],
            payload.phone.strip()[:40],
            payload.plan.strip()[:80],
        ],
    )
    return {
        "ok": True,
        "referenceId": ref_id,
        "message": f"Thank you, {payload.name.strip()}. Your request for {payload.plan} has been recorded.",
    }


# Serve built React frontend if dist/ exists (for single-container Docker deployments)
if DIST_DIR.exists():
    assets_dir = DIST_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")
    src_assets_dir = DIST_DIR / "src" / "assets"
    if src_assets_dir.exists():
        app.mount("/src/assets", StaticFiles(directory=str(src_assets_dir)), name="src-assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str) -> FileResponse:
        target = DIST_DIR / full_path
        if full_path and target.is_file():
            return FileResponse(str(target))
        return FileResponse(str(DIST_DIR / "index.html"))
