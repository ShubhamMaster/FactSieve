# FactSieve demo video

Files: `FactSieve_Demo_Video.mp4` (about 64 s, 1280x720, H.264 + AAC, Windows SAPI voice "Zira"), `FactSieve_Demo_Video.narration.txt`
(narration with start times), `make_demo.py` (drives the app and records), `screenshots/` (four 1280x720 PNGs of the running app for the poster).

## Start the app (from source, port 8002)
```
cd "E:\Final Year Projects\hrushikesh hire"
pip install -r requirements.txt          # project's own dependencies (already satisfied in the global Python 3.11 used here)
python -m uvicorn backend.main:app --port 8002
```
Check: http://localhost:8002/api/health returns `{"status":"ok","models":["lr"],...}`. No project file was modified.

## Re-run the recording
With the app running:
```
python -I -X utf8 make_demo.py              # screenshots + video
python -I -X utf8 make_demo.py --video-only # or --shots-only
```
Needs Playwright (Chromium), Windows SAPI and the toolkit `E:\Reaserch_Paper_work\_tools\demo_video.py`. Timing depends on machine load,
so the length varies by a few seconds (55-70 s target).

## What the video shows
Title card; typing the app's own "Sensational claim" sample and pressing Analyze (likely fake, 97.7 % calibrated confidence, strongest cues,
removed "picture link" and "@handle"); "Wire-style report" sample (news-agency dateline removed, likely real, 97.1 %); "Too short" sample
(not sure); batch page with three lines; Evidence page (AUROC 90.1 % same corpus vs 57.9 % other corpora, as shown by the app); dark mode; closing card
("style-based screening aid, not a fact-checker").

## Limits
- The sample texts are invented illustrations (README of the project), not corpus documents; the verdicts shown are single examples, not evidence of accuracy.
- Only the logistic-regression model is served; the encoder models are only reported on the Evidence page. Guide page and CSV download were not shown.
- Screenshots are taken in a separate plain browser run (no captions or cursor); screenshot 4 is the Evidence page in dark mode.
- Synthetic Windows voice; times (ms) on screen vary per run.
