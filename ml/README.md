# HirePulse AI — Machine Learning CV Shortlister (Python + scikit-learn)

This folder contains the complete standalone **Python / scikit-learn** machine learning pipeline — zero external LLM APIs required.

## Files
- `dataset.csv` — 224 labeled JD–CV pairs across 8 job categories and 4 classes (`Strong Match`, `Shortlist`, `Review`, `Not Recommended`).
- `train_model.py` — TF-IDF vectorization + 6 engineered features + compares `LogisticRegression`, `RandomForestClassifier`, and `LinearSVC` with 5-fold cross-validation + trains a `Ridge` regressor for `0–100%` match scoring.
- `predict.py` — CLI predictor supporting `.pdf`, `.docx`, and `.txt` CVs.
- `streamlit_app.py` — Ready-to-deploy **Streamlit Cloud** web app using the trained model.
- `requirements.txt` — Python dependencies.

## Quick Start (Local)
```bash
pip install -r ml/requirements.txt
python ml/train_model.py
python ml/predict.py --title "Python Data Scientist" --jd jd.txt --skills "python,sql,scikit-learn" --min-exp 3 --cvs cv1.pdf cv2.docx
```

## Deploy on Streamlit Cloud
1. Push this repository to GitHub.
2. Go to [share.streamlit.io](https://share.streamlit.io).
3. Select the repository and set **Main file path** to `ml/streamlit_app.py`.
4. Streamlit Cloud installs `ml/requirements.txt`, trains `ml/model.joblib` from `ml/dataset.csv`, and launches the app with zero API keys.
