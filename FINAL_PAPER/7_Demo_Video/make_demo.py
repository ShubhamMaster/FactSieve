"""Drive FactSieve (running on http://localhost:8002) in a browser, record a narrated ~1 minute demo + poster screenshots.

Start the app first (see README.md), then:  python -I -X utf8 make_demo.py [--shots-only] [--video-only]
"""
import sys, time
from pathlib import Path
sys.path.insert(0, r"E:\Reaserch_Paper_work\_tools")
from demo_video import Demo

URL = "http://localhost:8002/"
HERE = Path(__file__).resolve().parent
OUT = HERE / "FactSieve_Demo_Video.mp4"
WORK = HERE / "_work"
# the app's own invented sample text "Sensational claim" (same string as SAMPLES[1] in frontend/app.js)
SENSATIONAL = ("SHOCKING: You won't believe what they are hiding from you!!! Share this before it gets deleted \u2014 "
               "the media will never tell you the truth about this secret, pic.twitter.com/abc123 via @patriot_news")
BATCH = ("WASHINGTON (Reuters) - The Senate voted on Tuesday to extend funding for federal agencies through the end of the month.\n"
         "SHOCKING!!! Share this before they delete it via @patriot_news\n"
         "Hi")


def scroll(p, y, settle=0.5):
    """Scroll (smooth downwards, instant back to the top), then wait until it has settled (clicks need stable positions)."""
    p.evaluate("y => window.scrollTo({top: y, behavior: y ? 'smooth' : 'instant'})", y)
    time.sleep(0.1 if y == 0 else settle)


def video():
    d = Demo(OUT, "FactSieve", "Leakage-aware fake news screening with calibrated confidence and an honest \u201cnot sure\u201d",
             workdir=WORK, rate=1)
    mc = lambda sel: d.move_click(sel, steps=12, delay=0.3)
    with d.run(URL) as p:
        d.title_card(4.0, "FactSieve. A leakage-aware fake news screening aid.")
        d.say("It runs here from source. I type one of the app's own invented sample texts, not a real article.",
              lambda: d.type_into("#text", SENSATIONAL, delay_ms=14))
        d.say("Analyze gives likely fake, with a calibrated probability of about ninety-eight percent.",
              lambda: (mc("#goBtn"), scroll(p, 250)))
        d.say("Below are the words that drove the score, and the source marks removed first, so it judges the writing, not the publisher.",
              lambda: (p.mouse.move(900, 365, steps=12), d.pause(1.5), p.mouse.move(740, 495, steps=12), d.pause(1.2)))
        d.say("A wire-style text loses its dateline and reads as likely real.",
              lambda: (scroll(p, 0), mc("summary"), mc('[data-sample="0"]'), p.evaluate("document.querySelector('details.samples').open = false"), scroll(p, 250)))
        d.say("A too-short text gets not sure. The app abstains rather than guess.",
              lambda: (scroll(p, 0), mc("summary"), mc('[data-sample="2"]'), p.evaluate("document.querySelector('details.samples').open = false"), scroll(p, 250)))
        d.say("The batch page scores up to fifty texts at once, with a CSV export.",
              lambda: (scroll(p, 0), mc('[data-tab="batch"]'),
                       p.fill("#batchText", BATCH), mc("#batchBtn"), d.pause(0.6), scroll(p, 300)))
        d.say("The Evidence page shows why: ninety point one percent AUROC on the training corpus, only fifty seven point nine on other corpora. There is a dark mode too.",
              lambda: (mc('[data-tab="evidence"]'), d.pause(3.0), mc("#themeBtn")))
        d.pause(0.5)
        # closing card
        p.evaluate("() => window.__setTitle('FactSieve', 'A style-based screening aid, not a fact-checker. It never looks anything up.', 'Never use the verdict to remove or rank content automatically.')")
        d.caption("")
        d.say("A style-based screening aid, not a fact-checker. Always verify.",
              caption="", min_seconds=5.0)
    return d


def shots():
    from playwright.sync_api import sync_playwright
    sd = HERE / "screenshots"; sd.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        p = b.new_page(viewport={"width": 1280, "height": 720})
        p.goto(URL, wait_until="domcontentloaded"); p.wait_for_timeout(600)
        p.fill("#text", SENSATIONAL); p.click("#goBtn"); p.wait_for_timeout(900)
        p.evaluate("window.scrollTo(0, 250)"); p.wait_for_timeout(300)
        p.screenshot(path=str(sd / "screenshot_1_verdict_likely_fake.png"))
        p.evaluate("window.scrollTo(0, 420)"); p.wait_for_timeout(300)
        p.screenshot(path=str(sd / "screenshot_2_cues_and_removed_marks.png"))
        p.evaluate("window.scrollTo(0, 0)")
        p.click('[data-tab="batch"]'); p.fill("#batchText", BATCH); p.click("#batchBtn"); p.wait_for_timeout(900)
        p.screenshot(path=str(sd / "screenshot_3_batch.png"))
        p.click('[data-tab="evidence"]'); p.wait_for_timeout(900)
        p.screenshot(path=str(sd / "screenshot_4_evidence_dark.png"))  # replaced below by dark version
        p.click("#themeBtn"); p.wait_for_timeout(600)
        p.screenshot(path=str(sd / "screenshot_4_evidence_dark.png"))
        b.close()


if __name__ == "__main__":
    if "--video-only" not in sys.argv:
        shots()
    if "--shots-only" not in sys.argv:
        video()
