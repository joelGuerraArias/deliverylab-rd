@echo off
echo Limpiando cache y reiniciando servidores...
echo.

echo [1/3] Deteniendo servidores...
taskkill /F /IM node.exe 2>nul
taskkill /F /IM python.exe 2>nul
timeout /t 2 /nobreak >nul

echo [2/3] Limpiando cache de Vite...
if exist node_modules\.vite rmdir /s /q node_modules\.vite
if exist dist rmdir /s /q dist

echo [3/3] Reiniciando servidores...
start "Backend - DeliveryLab RD" cmd /k "cd backend && python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000"
timeout /t 3 /nobreak >nul
start "Frontend - DeliveryLab RD" cmd /k "npm run dev"

echo.
echo ========================================
echo   Servidores reiniciados!
echo ========================================
echo.
echo Abre: http://localhost:5173
echo.
echo Si aun ves el proyecto anterior:
echo 1. Presiona Ctrl+Shift+R para forzar recarga
echo 2. O abre en modo incognito
echo.
pause
