#!/bin/bash

echo "========================================"
echo "  DeliveryLab RD - Iniciando Backend"
echo "========================================"
echo ""

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo "[1/5] Verificando Python..."
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python3 no está instalado o no está en PATH"
    echo "Por favor instala Python 3.8 o superior"
    exit 1
fi

echo "[2/5] Creando entorno virtual si no existe..."
if [ ! -d "venv" ]; then
    echo "Creando entorno virtual..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "ERROR: No se pudo crear el entorno virtual"
        exit 1
    fi
fi

echo "[3/5] Activando entorno virtual..."
source venv/bin/activate
if [ $? -ne 0 ]; then
    echo "ERROR: No se pudo activar el entorno virtual"
    exit 1
fi

echo "[4/5] Instalando dependencias..."
python -m pip install --upgrade pip > /dev/null 2>&1
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "ERROR: No se pudieron instalar las dependencias"
    exit 1
fi

echo "[5/5] Iniciando servidor FastAPI..."
echo ""
echo "========================================"
echo "  Backend iniciado correctamente!"
echo "========================================"
echo ""
echo "Servidor corriendo en: http://127.0.0.1:8000"
echo "Documentación API: http://127.0.0.1:8000/docs"
echo ""
echo "Presiona Ctrl+C para detener el servidor"
echo ""
echo "========================================"
echo ""

python -m uvicorn app:app --reload --host 127.0.0.1 --port 8000
