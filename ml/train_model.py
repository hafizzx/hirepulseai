"""
HirePulse AI — CV Shortlisting ML Training Pipeline
Trains and compares classical scikit-learn models on labeled JD-CV pairs:
  - Multinomial Logistic Regression
  - Random Forest Classifier
  - Linear Support Vector Classifier (Calibrated)
  - Ridge Regressor for continuous 0–100 match score prediction

Usage:
  python ml/train_model.py
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    precision_score,
    recall_score,
)
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.svm import LinearSVC

BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "dataset.csv"
ARTIFACT_PATH = BASE_DIR / "model.joblib"
METRICS_PATH = BASE_DIR / "metrics.json"

LABELS = ["Strong Match", "Shortlist", "Review", "Not Recommended"]
ACTION_VERBS = {
    "led", "built", "reduced", "improved", "managed", "delivered",
    "automated", "scaled", "optimized", "increased", "designed", "launched",
}


def tokenize(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9.+#]+", str(text).lower()))


def engineer_features(df: pd.DataFrame, vectorizer: TfidfVectorizer) -> np.ndarray:
    jd_vecs = vectorizer.transform(df["job_description"].fillna(""))
    cv_vecs = vectorizer.transform(df["cv_text"].fillna(""))

    rows = []
    for idx, row in df.iterrows():
        i = df.index.get_loc(idx)
        cos_sim = float(cosine_similarity(jd_vecs[i], cv_vecs[i])[0, 0])

        req_skills = [s.strip().lower() for s in str(row["required_skills"]).split(",") if s.strip()]
        cv_lower = str(row["cv_text"]).lower()
        if req_skills:
            hits = sum(1 for s in req_skills if s in cv_lower)
            skill_overlap = hits / len(req_skills)
        else:
            skill_overlap = 0.0

        min_exp = max(1.0, float(row["min_experience"] or 1.0))
        cand_exp = max(0.0, float(row["candidate_years"] or 0.0))
        exp_ratio = min(1.5, cand_exp / min_exp)

        title_tokens = tokenize(row["job_title"])
        cv_tokens = tokenize(cv_lower)
        title_overlap = len(title_tokens & cv_tokens) / max(1, len(title_tokens))

        verb_density = min(1.0, len(ACTION_VERBS & cv_tokens) / 5.0)
        has_quant = 1.0 if re.search(r"\b\d+\s*%", cv_lower) else 0.0

        rows.append([cos_sim, skill_overlap, exp_ratio, title_overlap, verb_density, has_quant])

    return np.array(rows, dtype=np.float64)


def main() -> None:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(f"Training dataset not found at {DATASET_PATH}")

    df = pd.read_csv(DATASET_PATH)
    print(f"Loaded {len(df)} labeled CV-JD training pairs from {DATASET_PATH.name}")

    train_df, test_df = train_test_split(
        df,
        test_size=0.2,
        random_state=42,
        stratify=df["label"],
    )

    vectorizer = TfidfVectorizer(ngram_range=(1, 2), stop_words="english", min_df=1)
    corpus = pd.concat([train_df["job_description"], train_df["cv_text"]]).fillna("")
    vectorizer.fit(corpus)

    X_train_raw = engineer_features(train_df, vectorizer)
    X_test_raw = engineer_features(test_df, vectorizer)

    scaler = StandardScaler()
    X_train = scaler.fit_transform(X_train_raw)
    X_test = scaler.transform(X_test_raw)

    y_train = train_df["label"].values
    y_test = test_df["label"].values

    candidates = {
        "LogisticRegression": LogisticRegression(max_iter=1000, C=1.5, random_state=42),
        "RandomForest": RandomForestClassifier(n_estimators=200, random_state=42),
        "LinearSVC": CalibratedClassifierCV(LinearSVC(random_state=42), cv=3),
    }

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    comparison = {}
    best_name = ""
    best_f1 = -1.0
    best_clf = None

    for name, model in candidates.items():
        cv_scores = cross_val_score(model, X_train, y_train, cv=cv, scoring="f1_macro")
        model.fit(X_train, y_train)
        preds = model.predict(X_test)
        acc = float(accuracy_score(y_test, preds))
        prec = float(precision_score(y_test, preds, average="macro", zero_division=0))
        rec = float(recall_score(y_test, preds, average="macro", zero_division=0))
        f1 = float(f1_score(y_test, preds, average="macro", zero_division=0))

        comparison[name] = {
            "cv_f1_mean": round(float(cv_scores.mean()), 4),
            "test_accuracy": round(acc, 4),
            "test_precision_macro": round(prec, 4),
            "test_recall_macro": round(rec, 4),
            "test_f1_macro": round(f1, 4),
        }
        print(f"  {name}: CV F1={cv_scores.mean():.3f} | Test Acc={acc:.3f} | Test F1={f1:.3f}")

        if f1 > best_f1:
            best_f1 = f1
            best_name = name
            best_clf = model

    best_preds = best_clf.predict(X_test)
    cm = confusion_matrix(y_test, best_preds, labels=LABELS).tolist()

    # Train continuous match score regressor (0–100)
    regressor = Ridge(alpha=1.0)
    regressor.fit(X_train, train_df["match_score"].values.astype(np.float64))
    score_preds = np.clip(regressor.predict(X_test), 0, 100)
    mae = float(mean_absolute_error(test_df["match_score"].values, score_preds))

    print(f"\nBest Classifier: {best_name} (Test F1: {best_f1:.3f})")
    print(f"Score Regressor MAE: {mae:.2f} points (out of 100)")
    print("\nClassification Report:")
    print(classification_report(y_test, best_preds, labels=LABELS, zero_division=0))

    artifact = {
        "best_model_name": best_name,
        "classifier": best_clf,
        "regressor": regressor,
        "vectorizer": vectorizer,
        "scaler": scaler,
        "labels": LABELS,
        "feature_names": [
            "tfidf_cosine_similarity",
            "skill_overlap_ratio",
            "experience_ratio",
            "title_overlap",
            "action_verb_density",
            "quantified_achievements",
        ],
    }
    joblib.dump(artifact, ARTIFACT_PATH)

    metrics = {
        "best_model": best_name,
        "dataset_size": int(len(df)),
        "train_size": int(len(train_df)),
        "test_size": int(len(test_df)),
        "regressor_mae": round(mae, 2),
        "labels": LABELS,
        "confusion_matrix": cm,
        "model_comparison": comparison,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(f"\nSaved trained model to {ARTIFACT_PATH}")
    print(f"Saved metrics report to {METRICS_PATH}")


if __name__ == "__main__":
    main()
