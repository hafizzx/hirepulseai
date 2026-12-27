"""
HirePulse AI — Local ML CV Shortlisting Predictor (CLI)
Loads the trained scikit-learn model (ml/model.joblib) and scores PDF, DOCX, or TXT CVs.

Usage:
  python ml/predict.py --jd jd.txt --skills "python,sql,pandas" --min-exp 3 --cvs cv1.pdf cv2.docx
"""

from __future__ import annotations

import argparse
import re
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from docx import Document
from pypdf import PdfReader

from train_model import ARTIFACT_PATH, engineer_features


def extract_text(file_path: Path) -> str:
    ext = file_path.suffix.lower()
    if ext == ".pdf":
        reader = PdfReader(str(file_path))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    if ext == ".docx":
        doc = Document(str(file_path))
        return "\n".join(p.text for p in doc.paragraphs)
    return file_path.read_text(encoding="utf-8", errors="ignore")


def detect_years(text: str) -> float:
    matches = re.findall(r"(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)", text.lower())
    nums = [float(m) for m in matches if 0 < float(m) <= 40]
    return max(nums) if nums else 0.0


def predict_cvs(job_title: str, job_description: str, skills: list[str], min_exp: float, cv_items: list[tuple[str, str]]):
    if not ARTIFACT_PATH.exists():
        raise FileNotFoundError("Model not trained yet. Run: python ml/train_model.py")

    artifact = joblib.load(ARTIFACT_PATH)
    vectorizer = artifact["vectorizer"]
    scaler = artifact["scaler"]
    classifier = artifact["classifier"]
    regressor = artifact["regressor"]

    rows = []
    for name, text in cv_items:
        rows.append({
            "job_title": job_title,
            "job_description": job_description,
            "required_skills": ", ".join(skills),
            "min_experience": min_exp,
            "cv_text": text,
            "candidate_years": detect_years(text),
        })

    df = pd.DataFrame(rows)
    X_raw = engineer_features(df, vectorizer)
    X = scaler.transform(X_raw)

    labels = classifier.predict(X)
    probs = classifier.predict_proba(X)
    scores = np.clip(regressor.predict(X), 0, 100)

    results = []
    for idx, (name, text) in enumerate(cv_items):
        lower = text.lower()
        matched = [s for s in skills if s.lower() in lower]
        missing = [s for s in skills if s.lower() not in lower]
        prob_map = {str(cls): round(float(p) * 100, 1) for cls, p in zip(classifier.classes_, probs[idx])}
        results.append({
            "file": name,
            "match_score": round(float(scores[idx]), 1),
            "recommendation": str(labels[idx]),
            "detected_years": rows[idx]["candidate_years"],
            "cosine_similarity": round(float(X_raw[idx, 0]) * 100, 1),
            "skill_overlap_pct": round(float(X_raw[idx, 1]) * 100, 1),
            "matched_skills": matched,
            "missing_skills": missing,
            "probabilities": prob_map,
        })

    return sorted(results, key=lambda r: r["match_score"], reverse=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Score candidate CVs using trained HirePulse AI ML model.")
    parser.add_argument("--title", default="Target Role")
    parser.add_argument("--jd", required=True, help="Path to Job Description .txt file")
    parser.add_argument("--skills", default="", help="Comma-separated required skills")
    parser.add_argument("--min-exp", type=float, default=2.0)
    parser.add_argument("--cvs", nargs="+", required=True, help="Paths to CV files (.pdf, .docx, .txt)")
    args = parser.parse_args()

    jd_text = Path(args.jd).read_text(encoding="utf-8", errors="ignore")
    skills = [s.strip() for s in args.skills.split(",") if s.strip()]
    cv_items = [(Path(p).name, extract_text(Path(p))) for p in args.cvs]

    ranked = predict_cvs(args.title, jd_text, skills, args.min_exp, cv_items)
    for rank, item in enumerate(ranked, start=1):
        print(f"#{rank} {item['file']} -> {item['match_score']}% ({item['recommendation']})")
        print(f"    Matched: {', '.join(item['matched_skills']) or 'None'}")
        print(f"    Missing: {', '.join(item['missing_skills']) or 'None'}")


if __name__ == "__main__":
    main()
