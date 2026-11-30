# AirfareIndex — Complete Local Development Server Starter
# Starts both the Python Flask Backend (Port 5000) and the React Vite Frontend (Port 5173)

$backendDir = Join-Path $PSScriptRoot "backend"
$frontendDir = Join-Path $PSScriptRoot "frontend"
$pythonExe = Join-Path $backendDir "venv\Scripts\python.exe"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  AirfareIndex — Starting Full-Stack Development Servers" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Verify Python Virtual Environment
if (-not (Test-Path $pythonExe)) {
    Write-Host "[!] Virtual environment not found at $pythonExe." -ForegroundColor Yellow
    Write-Host "[*] Creating virtual environment and installing dependencies..." -ForegroundColor Yellow
    python -m venv (Join-Path $backendDir "venv")
    & (Join-Path $backendDir "venv\Scripts\pip.exe") install -r (Join-Path $backendDir "requirements.txt")
}

# 2. Start Flask Backend in Background
Write-Host "`n[*] Starting Flask Backend on http://127.0.0.1:5000..." -ForegroundColor Green
$backendProcess = Start-Process -FilePath $pythonExe -ArgumentList (Join-Path $backendDir "app.py") -PassThru -NoNewWindow

Start-Sleep -Seconds 2

# 3. Test Flask Health Check
try {
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/health" -Method Get -TimeoutSec 3 -ErrorAction Stop
    if ($health.status -eq "healthy") {
        Write-Host "[OK] Flask Backend is ONLINE (Model Loaded: $($health.model_loaded))" -ForegroundColor Green
    }
} catch {
    Write-Host "[!] Flask backend starting up or not yet listening on port 5000." -ForegroundColor Yellow
}

# 4. Start Vite Frontend
Write-Host "`n[*] Starting React + Vite Frontend on http://localhost:5173..." -ForegroundColor Green
Write-Host "    Press Ctrl+C to terminate the frontend and backend.`n" -ForegroundColor DarkGray

Set-Location $frontendDir
try {
    & npm.cmd run dev
} finally {
    Write-Host "`n[*] Stopping Flask Backend (PID: $($backendProcess.Id))..." -ForegroundColor Yellow
    Stop-Process -Id $backendProcess.Id -Force -ErrorAction SilentlyContinue
    Write-Host "[OK] Development servers stopped cleanly." -ForegroundColor Green
}
