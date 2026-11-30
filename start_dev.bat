@echo off
title AirfareIndex Development Servers
echo ==========================================================
echo   AirfareIndex — Starting Backend (5000) & Frontend (5173)
echo ==========================================================

set ROOT_DIR=%~dp0
set BACKEND_DIR=%ROOT_DIR%backend
set FRONTEND_DIR=%ROOT_DIR%frontend
set PYTHON_EXE=%BACKEND_DIR%\venv\Scripts\python.exe

echo [*] Launching Flask Backend on http://127.0.0.1:5000 in background...
start "AirfareIndex Flask Backend" cmd /k "cd /d "%BACKEND_DIR%" && "%PYTHON_EXE%" app.py"

echo [*] Launching React Vite Frontend on http://localhost:5173...
cd /d "%FRONTEND_DIR%"
npm run dev
