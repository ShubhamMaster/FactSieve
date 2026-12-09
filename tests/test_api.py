from fastapi.testclient import TestClient

from backend.detector import scrub
from backend.main import app

c = TestClient(app)
REUTERS = "WASHINGTON (Reuters) - The Senate voted on Tuesday to extend funding for federal agencies through the end of the month."


def test_health():
    r = c.get("/api/health").json()
    assert r["status"] == "ok" and "lr" in r["models"]


def test_index_served():
    r = c.get("/")
    assert r.status_code == 200 and "FactSieve" in r.text


def test_scrub_removes_artifacts():
    clean, hits = scrub("WASHINGTON (Reuters) - Hello world pic.twitter.com/x1 via @someone #news")
    assert "Reuters" not in clean and "twitter" not in clean and "@" not in clean and "#" not in clean
    assert {"wire_dateline", "pic_twitter", "user_handle", "hashtag_sign"} <= set(hits)


def test_analyze_shape_and_ranges():
    r = c.post("/api/analyze", json={"text": REUTERS, "threshold": 0.5}).json()
    assert r["verdict"] in {"fake", "real"}
    assert 0 <= r["p_fake"] <= 1 and 0.5 <= r["confidence"] <= 1
    assert any(x["rule"] == "wire_dateline" for x in r["removed"])


def test_threshold_makes_it_abstain():
    r = c.post("/api/analyze", json={"text": REUTERS, "threshold": 0.99}).json()
    assert r["verdict"] == "not_sure" and r["reason"] == "low_confidence"


def test_too_short_is_not_sure():
    r = c.post("/api/analyze", json={"text": "Hi"}).json()
    assert r["verdict"] == "not_sure" and r["reason"] == "too_short" and r["p_fake"] is None


def test_validation():
    assert c.post("/api/analyze", json={"text": "x" * 30, "threshold": 0.1}).status_code == 422
    assert c.post("/api/analyze", json={"text": "x" * 30, "model": "gpt"}).status_code == 400
    assert c.post("/api/batch", json={"texts": []}).status_code == 422
    assert c.post("/api/batch", json={"texts": ["a"] * 51}).status_code == 422


def test_batch():
    r = c.post("/api/batch", json={"texts": [REUTERS, "Hi"], "threshold": 0.5}).json()["results"]
    assert len(r) == 2 and r[1]["reason"] == "too_short"


def test_stats_are_from_paper():
    s = c.get("/api/stats").json()
    assert s["lr"]["auc_in_corpus"] > s["lr"]["auc_cross_corpus"] and len(s["corpora"]) == 6
