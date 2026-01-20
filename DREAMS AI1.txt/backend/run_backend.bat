@echo off
echo ========================================
echo   DeliveryLab RD - Iniciando Backend
echo ========================================
echo.

cd /d "%~dp0"

echo [1/5] Verificando Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python no esta instalado o no esta en PATH
    echo Por favor instala Python 3.8 o superior
    pause
    exit /b 1
)

echo [2/5] Creando entorno virtual si no existe...
if not exist "venv" (
    echo Creando entorno virtual...
    python -m venv venv
    if errorlevel 1 (
        echo ERROR: No se pudo crear el entorno virtual
        pause
        exit /b 1
    )
)

echo [3/5] Activando entorno virtual...
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo ERROR: No se pudo activar el entorno virtual
    pause
    exit /b 1
)

echo [4/5] Instalando dependencias...
python -m pip install --upgrade pip >nul 2>&1
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: No se pudieron instalar las dependencias
    pause
    exit /b 1
)

echo [5/5] Iniciando servidor FastAPI...
echo.
echo ========================================
echo   Backend iniciado correctamente!
echo ========================================
echo.
echo Servidor corriendo en: http://127.0.0.1:8000
echo Documentacion API: http://127.0.0.1:8000/docs
echo.
echo Presiona Ctrl+C para detener el servidor
echo.
echo ========================================
echo.

python -m uvicorn app:app --reload --host 127.0.0.1 --port 8000

pause
