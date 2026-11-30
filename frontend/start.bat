@echo off
echo ===================================================
echo   NyayaTrace AI - Digital Forensics Framework UI
echo   Initializing frontend dependencies & dev server
echo ===================================================

cd /d "%~dp0"

echo [1/2] Installing npm dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm install encountered an error.
    pause
    exit /b %ERRORLEVEL%
)

echo [2/2] Launching Vite development server...
echo Serving at http://localhost:5173
call npm run dev
pause
