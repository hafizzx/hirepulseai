"""
HirePulse AI — Streamlit Cloud App (Standalone Python ML Deployment)
Run locally:
  pip install -r ml/requirements.txt
  python ml/train_model.py
  streamlit run ml/streamlit_app.py
"""

from __future__ import annotations

import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import pandas as pd
import streamlit as st

from predict import extract_text, predict_cvs
from train_model import ARTIFACT_PATH, METRICS_PATH, main as train_main

st.set_page_config(page_title="HirePulse AI — ML CV Shortlister", layout="wide")
st.title("HirePulse AI — Trained ML CV Shortlister")
st.caption("Local scikit-learn TF-IDF + Feature Engineering model (zero external LLM API calls).")

if not ARTIFACT_PATH.exists():
    with st.spinner("Training scikit-learn model on ml/dataset.csv..."):
        train_main()

if METRICS_PATH.exists():
    metrics = json.loads(METRICS_PATH.read_text(encoding="utf-8"))
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Best Model", metrics["best_model"])
    c2.metric("Training Rows", metrics["dataset_size"])
    best_acc = metrics["model_comparison"][metrics["best_model"]]["test_accuracy"]
    c3.metric("Test Accuracy", f"{best_acc * 100:.1f}%")
    c4.metric("Score MAE", f"{metrics['regressor_mae']} pts")

st.divider()
col_l, col_r = st.columns([1, 1.3])

with col_l:
    job_title = st.text_input("Job Title", placeholder="e.g., Python Data Scientist")
    job_desc = st.text_area("Job Description", height=180, placeholder="Paste full job description...")
    skills_str = st.text_input("Required Skills (comma separated)", placeholder="python, scikit-learn, sql, pandas")
    min_exp = st.number_input("Minimum Years Experience", min_value=0.0, max_value=25.0, value=2.0, step=0.5)
    uploaded = st.file_uploader("Upload CVs (PDF, DOCX, TXT)", type=["pdf", "docx", "txt"], accept_multiple_files=True)
    run_btn = st.button("Rank Candidates", type="primary", use_container_width=True)

with col_r:
    st.subheader("Ranked Shortlist")
    if run_btn:
        if len(job_desc.strip()) < 20 or not uploaded:
            st.warning("Please enter a job description and upload at least one CV file.")
        else:
            cv_items = []
            for f in uploaded:
                suffix = Path(f.name).suffix
                with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
                    tmp.write(f.read())
                    tmp_path = Path(tmp.name)
                text = extract_text(tmp_path)
                tmp_path.unlink(missing_ok=True)
                cv_items.append((f.name, text))

            skills = [s.strip() for s in skills_str.split(",") if s.strip()]
            ranked = predict_cvs(job_title or "Target Role", job_desc, skills, min_exp, cv_items)
            df = pd.DataFrame(ranked)
            st.dataframe(
                df[["file", "match_score", "recommendation", "detected_years", "skill_overlap_pct", "cosine_similarity"]],
                use_container_width=True,
            )
            st.download_button(
                "Download Shortlist CSV",
                data=df.to_csv(index=False),
                file_name="hirepulse_shortlist.csv",
                mime="text/csv",
            )
