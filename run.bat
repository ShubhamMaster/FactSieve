@echo off
rem Start FactSieve on http://localhost:8000
cd /d "%~dp0"
if not exist .venv (python -m venv .venv && .venv\Scripts\pip install -r requirements.txt)
start "" http://localhost:8000
.venv\Scripts\python -m uvicorn backend.main:app --port 8000
