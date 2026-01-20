# 🚀 Instrucciones para Iniciar DeliveryLab RD

## Opción 1: Script Automático (Recomendado)

### Windows
Doble clic en `INICIAR.bat` o ejecuta:
```bash
INICIAR.bat
```

Esto abrirá dos ventanas:
- **Backend**: http://localhost:8000
- **Frontend**: http://localhost:5173

## Opción 2: Manual

### Paso 1: Iniciar Backend
Abre una terminal y ejecuta:
```bash
cd backend
python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

El backend estará disponible en: **http://localhost:8000**

### Paso 2: Iniciar Frontend
Abre **otra terminal** (deja el backend corriendo) y ejecuta:
```bash
npm run dev
```

El frontend estará disponible en: **http://localhost:5173**

## Verificar que todo funciona

1. Abre tu navegador en: **http://localhost:5173**
2. Deberías ver la página principal de DeliveryLab RD
3. Navega por las diferentes secciones usando el menú superior

## Solución de Problemas

### El backend no inicia
- Verifica que Python 3.8+ esté instalado: `python --version`
- Instala las dependencias: `cd backend && pip install -r requirements.txt`

### El frontend no inicia
- Verifica que Node.js 16+ esté instalado: `node --version`
- Instala las dependencias: `npm install`

### Error de CORS
- Asegúrate de que el backend esté corriendo en el puerto 8000
- Verifica que el frontend esté en el puerto 5173

### Los gráficos no aparecen
- Ejecuta una simulación primero (ve a "Simulador de mercado")
- Los gráficos se generan automáticamente después de cada simulación

## Estructura de URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs (Swagger UI)
- **Health Check**: http://localhost:8000/health

## Detener los Servidores

Presiona `Ctrl + C` en cada ventana de terminal para detener los servidores.
