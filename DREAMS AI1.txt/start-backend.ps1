# Script para iniciar el backend
Write-Host "Iniciando backend en http://localhost:8000..." -ForegroundColor Green
cd backend
python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
