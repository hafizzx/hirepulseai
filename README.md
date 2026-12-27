# HirePulse AI — Intelligent Resume Screening & Candidate Shortlisting

<p align="center">
  <strong>AI-powered recruitment assistance for faster, more structured candidate screening.</strong>
</p>

<p align="center">
  <a href="https://hirepulse-ai-1.ai.studio/">Live Demo</a>
</p>

---

## Overview

**HirePulse AI** is an intelligent recruitment platform designed to help recruiters review resumes, evaluate candidate suitability, and make the initial shortlisting process more efficient.

Traditional resume screening can be time-consuming and inconsistent, especially when recruiters receive a large number of applications. HirePulse AI combines a modern web interface, document extraction tools, and a machine-learning-based screening engine to assist with candidate evaluation.

The system uses **TF-IDF text features** and a **Multinomial Logistic Regression** classifier in its local ML engine to analyse resume-related text and support candidate-fit classification and scoring.

> HirePulse AI is a decision-support tool. Its predictions should be reviewed by a human recruiter and should not be treated as the sole basis for employment decisions.

## Live Application

**[Open HirePulse AI](https://hirepulse-ai-1.ai.studio/)**

## Key Capabilities

- **Resume screening:** Supports the resume-review workflow.
- **Document text extraction:** Includes libraries for extracting text from PDF and DOCX documents.
- **AI-assisted candidate evaluation:** Uses a local machine-learning engine to analyse text and estimate candidate suitability.
- **Candidate fit analysis:** Supports candidate-fit assessment and shortlisting.
- **Recruitment-focused interface:** Provides a web interface for interacting with the screening workflow.
- **Screening metrics:** The local ML engine reports model evaluation metrics to help assess its performance.

*The exact file types and workflow steps available in a deployed environment depend on the application's current configuration.*

## Technology Stack

The following technologies are confirmed in the project's dependencies or runtime setup.

### Frontend

| Technology | Role in HirePulse AI |
|---|---|
| **React 19** | Builds the component-based user interface. |
| **TypeScript** | Adds static typing to components, props, and application logic. |
| **Vite 8.4.6** | Provides the frontend development server and production build tooling. |
| **Tailwind CSS 4** | Provides utility-first styling for the interface. |
| **@tailwindcss/vite** | Integrates Tailwind CSS 4 with Vite. |
| **lucide-react** | Supplies icons used throughout the interface. |

### Backend and Runtime

| Technology | Role in HirePulse AI |
|---|---|
| **Node.js** | JavaScript runtime for the application server and tooling. |
| **Express 4** | Handles the Node.js server layer. |
| **tsx** | Runs the TypeScript server entry point directly. |
| **dotenv** | Loads configuration values from environment variables. |

The development server is started through `tsx server.ts` and runs on port **3000** in the local setup.

### Machine Learning and NLP

| Technology / Method | Role |
|---|---|
| **TF-IDF (Term Frequency–Inverse Document Frequency)** | Converts text into numerical features based on the importance of words in the text. |
| **Multinomial Logistic Regression** | Classifies text features for the local screening model. |
| **Local ML engine** | Trains and evaluates the screening model using the project's local dataset. |

#### How the ML workflow works

1. **Text input:** Resume-related text is prepared for analysis.
2. **Text representation:** TF-IDF converts the text into numerical feature vectors.
3. **Model training:** Multinomial Logistic Regression learns patterns from the labelled training examples.
4. **Prediction:** The trained model produces a classification for new input.
5. **Evaluation:** Model performance is measured on a test split.

#### Reported model evaluation

The local ML engine reported the following results in the development environment:

| Metric | Reported result |
|---|---:|
| Training dataset size | 224 rows |
| Test accuracy | 95.8% |
| Macro F1-score | 95.8% |
| Score MAE | 7.17 |

**Metric notes:**
- **Accuracy** measures the proportion of test predictions that were correct.
- **Macro F1-score** calculates the F1-score for each class and averages them equally, giving each class the same weight.
- **MAE (Mean Absolute Error)** measures the average absolute difference between predicted and actual scores.

These are the reported results from the current local model run, not a guarantee of performance on every dataset or real-world hiring scenario. Results can change with different data, splits, and model settings.

### Document Processing and AI SDK

| Package | Role |
|---|---|
| **pdf-parse** | Extracts text from PDF documents. |
| **mammoth** | Extracts text from DOCX documents. |
| **@google/genai** | Google GenAI JavaScript SDK included in the project dependencies for integration with Google's generative AI services. |

The presence of an SDK in the dependencies does not by itself establish which application features call it; those depend on the implemented code and configuration.

## Application Architecture

At a high level, the project combines these layers:

```text
                 HirePulse AI
                      |
          React + TypeScript Frontend
                      |
             Vite Development Tooling
                      |
             Node.js / Express Server
                      |
          Resume Document Processing
              /              \
         PDF files         DOCX files
        pdf-parse          mammoth
              \              /
               Extracted Text
                      |
             Local ML Screening
                      |
             TF-IDF Vectorization
                      |
        Multinomial Logistic Regression
                      |
          Candidate-fit Prediction
                      |
            Recruiter Review
```

This is a conceptual overview of the confirmed technologies and ML workflow, not a complete API or deployment diagram.

## Project Structure

The application uses a React/Vite frontend and a TypeScript server entry point. A simplified view of the known structure is:

```text
HirePulse-AI/
├── server.ts                 # Node.js / Express server entry point
├── vite.config.ts            # Vite configuration
├── package.json              # Dependencies and npm scripts
├── index.html                # Vite application HTML entry
├── src/
│   ├── components/            # React UI components
│   ├── data/                  # Application content/data modules
│   ├── types/                 # TypeScript types
│   └── ...                    # Other frontend source files
├── backend/                   # Additional backend/model files, if present
└── dist/                      # Production build output
```

*This is an illustrative overview, not a verified exhaustive directory listing. Keep or adjust entries to match the repository.*

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_PROJECT_FOLDER>
```

Replace the placeholders with your actual repository URL and folder name.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

If your local configuration requires API keys or other secrets, create a `.env` file using the variable names expected by the application.

```env
# Add only the environment variables required by your local configuration.
```

Do not commit `.env` files, API keys, or other secrets to GitHub.

### 4. Run the development server

```bash
npm run dev
```

The local application server is configured to run on:

```text
http://localhost:3000
```

### 5. Create a production build

```bash
npm run build
```

Vite generates the production frontend build in the `dist/` directory.

## Available npm Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Starts the local application through `tsx server.ts`. |
| `npm run build` | Builds the frontend for production using Vite. |
| `npm run preview` | Starts Vite's preview server for the production build. |
| `npm run lint` | Runs the TypeScript compiler in no-emit mode (`tsc --noEmit`). |
| `npm run start` | Runs the configured `node server.ts` command. |

**Note:** The `start` script is the command currently defined in the project scripts. Since the entry point is TypeScript, verify that the production runtime supports this command; the development command uses `tsx`.

## Development Notes

- The local Node/Express server uses port `3000`.
- The ML engine has reported training on 224 rows in the local development environment.
- Keep training and test data separated when evaluating model performance.
- Do not expose API keys or private candidate information in source control.
- Test document extraction with different PDF and DOCX files, because document formatting can affect extracted text.
- Human review is important: model predictions can contain errors and may reflect limitations or bias in training data.

## Responsible Use

Hiring decisions can significantly affect people's lives. HirePulse AI should be used to assist—not replace—qualified human judgement.

Recommended safeguards:

- Review original resumes alongside model outputs.
- Do not use protected characteristics as screening criteria.
- Check training data for representativeness and bias.
- Provide a way for recruiters to correct or override model predictions.
- Protect candidate documents and personal information.
- Evaluate the model on representative, held-out data before relying on it.

## Future Improvements

Potential areas for further development include:

- More comprehensive model evaluation and validation.
- Explainable candidate-fit results.
- Improved handling of different resume layouts and formats.
- Recruiter feedback and human-in-the-loop review.
- Monitoring for model drift and unfair outcomes.
- Automated tests for document parsing and screening workflows.

These are possible improvements, not claims that they are already implemented.

## Author

**Abdullah**  
BS Computer Science | AI / Machine Learning

## License

Add the license that applies to this repository. If no license has been selected, the project should be treated as having no explicit open-source reuse permission.
