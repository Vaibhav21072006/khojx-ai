@echo off
setlocal enabledelayedexpansion

echo ==============================================================================
echo               NyayaTrace AI — Digital Forensics Framework
echo                         Starting Backend Server
echo ==============================================================================
echo.

cd /d "%~dp0"

REM 1. Locate Python
set "PYTHON_EXE=python"
where %PYTHON_EXE% >nul 2>&1
if %ERRORLEVEL% neq 0 (
    if exist "%LOCALAPPDATA%\Python\pythoncore-3.14-64\python.exe" (
        set "PYTHON_EXE=%LOCALAPPDATA%\Python\pythoncore-3.14-64\python.exe"
    ) else if exist "%LOCALAPPDATA%\Python\pythoncore-3.12-64\python.exe" (
        set "PYTHON_EXE=%LOCALAPPDATA%\Python\pythoncore-3.12-64\python.exe"
    )
)

echo [1/5] Checking Python interpreter...
%PYTHON_EXE% --version
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Python not found. Please install Python 3.11+ and add it to your PATH.
    pause
    exit /b 1
)

REM 2. Create virtual environment if it doesn't exist
if not exist "venv\Scripts\activate.bat" (
    echo [2/5] Creating Python virtual environment (venv)...
    %PYTHON_EXE% -m venv venv
    if %ERRORLEVEL% neq 0 (
        echo [WARNING] venv creation returned non-zero. Attempting to use existing environment.
    )
) else (
    echo [2/5] Virtual environment (venv) already exists.
)

REM 3. Activate venv if it exists
if exist "venv\Scripts\activate.bat" (
    echo [3/5] Activating virtual environment...
    call venv\Scripts\activate.bat
    set "RUN_PY=python"
) else (
    echo [3/5] Using system Python environment...
    set "RUN_PY=%PYTHON_EXE%"
)

REM 4. Check .env configuration
if not exist ".env" (
    echo [4/5] .env not found. Copying .env.example to .env...
    copy .env.example .env
) else (
    echo [4/5] .env file detected.
)

REM 5. Install dependencies
echo [5/5] Ensuring dependencies are installed...
%RUN_PY% -m pip install -r requirements.txt --quiet

echo.
echo ==============================================================================
echo NyayaTrace AI Backend is launching at: http://localhost:8000
echo Swagger API Documentation available at: http://localhost:8000/docs
echo ReDoc Documentation available at: http://localhost:8000/redoc
echo Press CTRL+C to terminate the server.
echo ==============================================================================
echo.

%RUN_PY% -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

pause
