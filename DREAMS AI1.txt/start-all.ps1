# Script para iniciar backend y frontend
Write-Host "=== DeliveryLab RD - Iniciando Servidores ===" -ForegroundColor Cyan
Write-Host ""

# Iniciar backend en una nueva ventana
Write-Host "Iniciando backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000"

# Esperar un poco para que el backend inicie
Start-Sleep -Seconds 3

# Iniciar frontend en una nueva ventana
Write-Host "Iniciando frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; npm run dev"

Write-Host ""
Write-Host "=== Servidores iniciados ===" -ForegroundColor Green
Write-Host "Backend: http://localhost:8000" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "Presiona cualquier tecla para cerrar esta ventana (los servidores seguirán corriendo)..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
