"""FactSieve detector: scrub source artifacts -> model -> temperature-scaled probability -> verdict or "Not sure".

Self-contained copy of the logic of the research code (03_experiments/code/common.py and factsieve_app.py).
The default model is the pooled TF-IDF + logistic regression trained on five corpora (models/). A fine-tuned
DistilBERT / RoBERTa folder named  models/<name>__all__scrub__s0/  is used automatically if it is present.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

import numpy as np

MODELS = Path(__file__).resolve().parent.parent / "models"
MIN_CHARS = 15
MAX_CHARS = 4000

# Same rules, same order, as the paper (Section "Leakage Controls").
SCRUB_RULES = [
    ("wire_dateline", re.compile(r"(?m)^[^\n]{0,120}?\((?:Reuters|AP|AFP)\)\s*[-–—]+\s*"), ""),
    ("reuters_token", re.compile(r"\bReuters\b", re.I), " "),
    ("pic_twitter", re.compile(r"pic\.twitter\.com/\S+", re.I), " "),
    ("url", re.compile(r"(?:https?://|www\.)\S+|\b\S+\.(?:com|org|net|gov|ly|co)/\S*", re.I), " "),
    ("user_handle", re.compile(r"(?<![\w.])@\w{2,}"), " "),
    ("credit_line", re.compile(r"(?im)(?:featured image|image|photo|screenshot|screen capture)s?\s+(?:via|by|credit|courtesy)[^\n.]{0,120}[.\n]?"), " "),
    ("via_line", re.compile(r"(?im)^\s*(?:via|source|read more|h/t|watch)\s*:\s*[^\n]{0,120}$"), " "),
    ("getty", re.compile(r"\bGetty(?:\s+Images)?\b", re.I), " "),
    ("outlet_suffix", re.compile(r"\A([^\n]{10,300}?)\s+[-–—|]\s+(?:The New York Times|Breitbart)[ \t]*(?=\n|\Z)"), r"\1"),
    ("site_signature", re.compile(r"\b(?:21st Century Wire|21WIRE|Century Wire)\b", re.I), " "),
    ("hashtag_sign", re.compile(r"#(?=\w)"), ""),
]
RULE_LABEL = {
    "wire_dateline": "news-agency dateline", "reuters_token": "agency name", "pic_twitter": "picture link",
    "url": "web link", "user_handle": "@handle", "credit_line": "image credit", "via_line": "'via' / source line",
    "getty": "stock-photo credit", "outlet_suffix": "publisher name in headline", "site_signature": "site signature",
    "hashtag_sign": "hashtag sign",
}
_WS = re.compile(r"\s+")


def scrub(text: str):
    hits = []
    for name, rx, rep in SCRUB_RULES:
        text, n = rx.subn(rep, text)
        if n:
            hits.append(name)
    return _WS.sub(" ", text).strip(), hits


def sigmoid(z: float) -> float:
    return float(1.0 / (1.0 + np.exp(-np.clip(z, -50, 50))))


class Detector:
    def __init__(self, kind: str = "lr"):
        self.kind = kind
        base = MODELS / (f"{kind}__all__scrub__s0" + (".joblib" if kind == "lr" else ""))
        calib = MODELS / f"{kind}__all__scrub__s0.calib.json"
        self.T = float(json.loads(calib.read_text())["T"]) if calib.exists() else 1.0
        if kind == "lr":
            import joblib
            bundle = joblib.load(base)
            self.vec, self.clf = bundle["vectorizer"], bundle["model"]
            self.names = np.array(self.vec.get_feature_names_out())
        else:                                           # optional encoder, only if the Colab run was merged
            import torch
            from transformers import AutoModelForSequenceClassification, AutoTokenizer
            self.torch = torch
            self.tok = AutoTokenizer.from_pretrained(base)
            self.net = AutoModelForSequenceClassification.from_pretrained(base).eval()

    @staticmethod
    def available() -> list[str]:
        out = ["lr"] if (MODELS / "lr__all__scrub__s0.joblib").exists() else []
        for k in ("distilbert", "roberta"):
            if (MODELS / f"{k}__all__scrub__s0").is_dir():
                out.append(k)
        return out

    def predict(self, text: str, threshold: float = 0.8, top: int = 8) -> dict:
        text = (text or "")[:MAX_CHARS]
        clean, removed = scrub(text)
        base = {"removed": [{"rule": r, "label": RULE_LABEL[r]} for r in removed], "words": len(clean.split()), "model": self.kind,
                "threshold": threshold}
        if len(clean) < MIN_CHARS:
            return {**base, "verdict": "not_sure", "p_fake": None, "confidence": None, "reason": "too_short", "evidence": []}
        evidence = []
        if self.kind == "lr":
            x = self.vec.transform([clean])
            z = float(self.clf.decision_function(x)[0])
            contrib = x.multiply(self.clf.coef_).toarray().ravel()
            order = np.argsort(-np.abs(contrib))[:top]
            evidence = [{"term": str(self.names[i]), "weight": round(float(contrib[i]), 3), "toward": "fake" if contrib[i] > 0 else "real"}
                        for i in order if contrib[i] != 0]
        else:
            enc = self.tok(clean, truncation=True, max_length=256, return_tensors="pt")
            with self.torch.no_grad():
                lg = self.net(**enc).logits.float()
            z = float(lg[0, 1] - lg[0, 0])
        p = sigmoid(z / self.T)
        conf = max(p, 1 - p)
        if conf < threshold:
            verdict, reason = "not_sure", "low_confidence"
        else:
            verdict, reason = ("fake" if p >= 0.5 else "real"), None
        return {**base, "verdict": verdict, "p_fake": round(p, 4), "confidence": round(conf, 4), "reason": reason, "evidence": evidence}
