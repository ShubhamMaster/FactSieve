"""End-to-end test: loads the unpacked extension into Chromium, serves the pages in test/pages and the FactSieve API,
and checks that the badge appears on news articles only.   python tests/e2e_playwright.py <path-to-project-root>
Needs: pip install playwright && playwright install chromium"""
import subprocess, sys, time, os, tempfile, threading, http.server, socketserver, urllib.request, json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[2])
EXT = ROOT / "chrome_extension"
PAGES = EXT / "test" / "pages"
SHOTS = Path(os.environ.get("SHOTS", EXT / "test" / "shots")); SHOTS.mkdir(parents=True, exist_ok=True)

def serve():
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=str(PAGES), **k)
        def log_message(s, *a): pass
    srv = socketserver.TCPServer(("127.0.0.1", 8099), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv

def api_up():
    try: return json.load(urllib.request.urlopen("http://localhost:8000/api/health", timeout=2))["status"] == "ok"
    except Exception: return False

def badge(page):
    return page.evaluate("""() => { const h = document.getElementById('factsieve-host'); if (!h || !h.shadowRoot) return null;
        const p = h.shadowRoot.querySelector('.pill'); return p ? p.textContent : null; }""")

def wait_badge(page, want_text=None, timeout=12):
    t0 = time.time()
    while time.time() - t0 < timeout:
        b = badge(page)
        if b and "checking" not in b and (want_text is None or want_text in b): return b
        time.sleep(0.4)
    return badge(page)

results = []
def check(name, ok, detail=""):
    results.append((name, ok, detail)); print(("PASS " if ok else "FAIL ") + name + (" - " + detail if detail else ""))

api = None
if not api_up():
    api = subprocess.Popen([sys.executable, "-m", "uvicorn", "backend.main:app", "--port", "8000"], cwd=str(ROOT), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        if api_up(): break
        time.sleep(1)
srv = serve()
try:
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(prefix="fs_e2e_"), headless=False, viewport={"width": 1200, "height": 800},
            args=["--headless=new", f"--disable-extensions-except={EXT}", f"--load-extension={EXT}"])
        base = "http://127.0.0.1:8099/"
        page = ctx.new_page()
        # news pages -> badge
        for name in ("news_article.html", "news_sensational.html", "news_og_only.html"):
            page.goto(base + name); b = wait_badge(page)
            check(f"{name}: badge shown", b is not None and any(k in b for k in ("Likely", "Not sure")), str(b))
            page.screenshot(path=str(SHOTS / f"{name}.png"))
        page.goto(base + "news_article.html"); wait_badge(page)
        page.evaluate("document.getElementById('factsieve-host').shadowRoot.querySelector('.pill').click()")
        time.sleep(0.4)
        card = page.evaluate("document.getElementById('factsieve-host').shadowRoot.querySelector('.card') ? document.getElementById('factsieve-host').shadowRoot.querySelector('.card').innerText : null")
        check("details card opens with disclaimer", bool(card) and "not a fact-checker" in card, (card or "")[:60].replace("\n", " "))
        page.screenshot(path=str(SHOTS / "news_article_details.png"))
        # non-news pages -> nothing
        for name in ("home_page.html", "forum_thread.html", "search_results.html", "blog_index.html", "short_article.html"):
            page.goto(base + name); time.sleep(3.2)
            check(f"{name}: no badge", badge(page) is None)
        # late-rendering article
        page.goto(base + "late_article.html"); time.sleep(1)
        check("late_article: no badge before the text exists", badge(page) is None)
        b = wait_badge(page, timeout=14)
        check("late_article: badge appears after the text renders", b is not None, str(b))
        # server down -> offline pill
        if api: api.terminate(); api.wait(timeout=10); api = None; time.sleep(1)
        if not api_up():
            page.goto(base + "news_unseen.html"); time.sleep(3)
            b = wait_badge(page, "offline", timeout=10); check("server stopped: offline badge", b is not None and "offline" in b, str(b))
            page.screenshot(path=str(SHOTS / "offline.png"))
        ctx.close()
finally:
    srv.shutdown()
    if api: api.terminate()
fails = [r for r in results if not r[1]]
print(f"\n{len(results) - len(fails)}/{len(results)} passed"); sys.exit(1 if fails else 0)
