@echo off
title NyayaTrace / Khoj AI Launcher
echo ==============================================================================
echo                      NyayaTrace AI / Khoj AI
echo                  Digital Forensics Framework
echo ==============================================================================
echo.

cd /d "%~dp0"

if "%BACKEND_PORT%"=="" set BACKEND_PORT=8000
if "%PORT%"=="" set PORT=5173

echo [1/2] Launching Backend Server (FastAPI on http://127.0.0.1:%BACKEND_PORT%)...
start "NyayaTrace AI - Backend" cmd /k "cd /d ""%~dp0backend"" && call .\venv\Scripts\activate.bat && python -m uvicorn app.main:app --host 127.0.0.1 --port %BACKEND_PORT% --reload"

echo [2/2] Launching Frontend UI (Vite on http://localhost:%PORT%)...
start "NyayaTrace AI - Frontend" cmd /k "cd /d ""%~dp0frontend"" && set BACKEND_PORT=%BACKEND_PORT% && set PORT=%PORT% && npm run dev"

echo.
echo ==============================================================================
echo Services starting...
echo Frontend: http://localhost:%PORT%
echo Backend API Docs: http://127.0.0.1:%BACKEND_PORT%/docs
echo ==============================================================================
timeout /t 5
