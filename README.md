# FactSieve — fake news screening web application

Working implementation of the research paper *FactSieve: Leakage-Aware Fake News Detection with Cross-Corpus
Evaluation, Calibrated Confidence and Abstention*. Paste a headline or article and get **likely fake**, **likely real**
or **not sure**, with the calibrated probability, the words that drove the score and the source marks that were
removed first.

It is a **style-based screening aid, not a fact-checker**: it never looks anything up.

## Run
```
run.bat                                   (Windows: creates .venv, installs, opens http://localhost:8000)
```
or
```
pip install -r requirements.txt
python -m uvicorn backend.main:app --port 8000
```
Docker: `docker build -t factsieve . && docker run -p 8000:8000 factsieve`
Tests: `python -m pytest -q` (9 tests: scrubbing, verdict ranges, abstention, validation, batch, stats).
API documentation: http://localhost:8000/docs

## What is in it
| Part | File | Paper section |
|---|---|---|
| 10 artifact-scrubbing rules | `backend/detector.py` | Leakage Controls |
| TF-IDF + logistic regression, pooled over five corpora | `models/lr__all__scrub__s0.joblib` | Models |
| Temperature scaling (T = 1.02) | `models/*.calib.json` | Calibration |
| Confidence threshold → "not sure" | `Detector.predict` | Abstention |
| REST API: analyze, batch (≤ 50), stats, health | `backend/main.py` | – |
| Responsive UI: analyze, batch + CSV export, evidence page, how-it-works, dark mode, browser-only history, keyboard and screen-reader friendly | `frontend/` | – |

The *Evidence* page shows only measured values from the paper (logistic regression, three seeds): AUROC 90.1 % on the
training corpus against 57.9 % on other corpora; accuracy with and without abstention; corpus sizes
(`backend/stats.json`).

## Browser extension
`chrome_extension/` is a Manifest V3 extension (Chrome, Edge, Brave, Opera) that shows a live **Likely fake / Likely real / Not sure** badge on news articles
using this API. Install: `chrome://extensions` → Developer mode → Load unpacked → `chrome_extension`. See `chrome_extension/README.md`.

## Honest limits
- Only the logistic-regression model is served (4 MB, ~0.4 ms on a CPU). The Colab run of DistilBERT and RoBERTa
  (96 fine-tuning runs, T4 GPU, merged 10 Dec 2026) is reported on the Evidence page: RoBERTa ranks better on other
  corpora (66.2 % vs 57.9 % AUROC) but needs 502 MB and ~221 ms per document on a CPU thread and is *less* well
  calibrated out of corpus, so it is not the default. The result archive contains scores, not model weights; to serve
  an encoder, copy its weights folder `roberta__all__scrub__s0/` (+ `.calib.json`) from the Colab Drive folder into
  `models/` and install `torch` and `transformers` — the API then accepts `"model": "roberta"`. This path is untested.
- The trained model is the one saved by the laptop run on the six real corpora (five for training). It judges English
  writing style; labels in the corpora are proxies for veracity.
- Sample texts on the page are invented illustrations, not corpus documents. A text with a "(Reuters) -" dateline is
  cleaned of it before scoring, but the remaining wording can still push the score either way.
- Nothing pasted is stored on the server; history is in the browser's local storage.
- Never use the verdict to remove or rank content automatically.
