"""FactSieve web service.

    uvicorn backend.main:app --reload            (from the project folder)

GET  /api/health    status and available models
GET  /api/stats     measured results of the research paper (for the Evidence page)
POST /api/analyze   {"text": "...", "threshold": 0.8, "model": "lr"}
POST /api/batch     {"texts": ["...", "..."], "threshold": 0.8}   (at most 50 texts)
Everything else is served from frontend/.
"""
from __future__ import annotations

import json
import time
from contextlib import asynccontextmanager
from functools import lru_cache
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .detector import MAX_CHARS, Detector

ROOT = Path(__file__).resolve().parent.parent
FRONT = ROOT / "frontend"
@lru_cache(maxsize=4)
def detector(kind: str) -> Detector:
    return Detector(kind)


@asynccontextmanager
async def lifespan(_app):
    for kind in Detector.available():       # load models once at start-up, not on the first request
        detector(kind)
    yield


app = FastAPI(title="FactSieve", version="1.0.0", lifespan=lifespan,
              description="Style-based fake news screening aid with calibrated confidence and an honest 'not sure'.")


class AnalyzeIn(BaseModel):
    text: str = Field(..., max_length=20000)
    threshold: float = Field(0.8, ge=0.5, le=0.99)
    model: str = "lr"


class BatchIn(BaseModel):
    texts: list[str] = Field(..., min_length=1, max_length=50)
    threshold: float = Field(0.8, ge=0.5, le=0.99)


def _model(kind: str) -> Detector:
    if kind not in Detector.available():
        raise HTTPException(400, f"model '{kind}' is not available; available: {Detector.available()}")
    return detector(kind)


@app.get("/api/health")
def health():
    return {"status": "ok", "models": Detector.available(), "max_chars": MAX_CHARS}


@app.get("/api/stats")
def stats():
    return json.loads((Path(__file__).parent / "stats.json").read_text(encoding="utf-8"))


@app.post("/api/analyze")
def analyze(body: AnalyzeIn):
    t0 = time.perf_counter()
    r = _model(body.model).predict(body.text, body.threshold)
    r["ms"] = round((time.perf_counter() - t0) * 1000, 2)
    return r


@app.post("/api/batch")
def batch(body: BatchIn):
    d = _model("lr")
    rows = []
    for t in body.texts:
        r = d.predict(t, body.threshold, top=3)
        rows.append({"preview": (t.strip()[:90] + ("…" if len(t.strip()) > 90 else "")), **{k: r[k] for k in ("verdict", "p_fake", "confidence", "reason")}})
    return {"results": rows}


@app.get("/")
def index():
    return FileResponse(FRONT / "index.html")


app.mount("/", StaticFiles(directory=FRONT), name="static")
