@echo off
REM Start AI Backend on port 8000
cd /d C:\talent-match-ai-main\ai-backend
set PYTHONPATH=C:\talent-match-ai-main\ai-backend
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
pause
