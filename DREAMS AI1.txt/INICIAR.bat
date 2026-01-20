@echo off
echo ========================================
echo   DeliveryLab RD - Iniciando Servidores
echo ========================================
echo.

echo [1/2] Iniciando Backend en http://localhost:8000...
cd backend
start "Backend - DeliveryLab RD" cmd /k "python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000"
cd ..

timeout /t 3 /nobreak >nul

echo [2/2] Iniciando Frontend en http://localhost:5173...
start "Frontend - DeliveryLab RD" cmd /k "npm run dev"

echo.
echo ========================================
echo   Servidores iniciados!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Los servidores se abrieron en ventanas separadas.
echo Cierra esta ventana cuando quieras.
echo.
pause
