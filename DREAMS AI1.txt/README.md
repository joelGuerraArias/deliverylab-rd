# DeliveryLab RD

Sistema de simulación de mercado de plataformas de delivery de dos lados para proyecto final de Microeconomía II.

## Características

- 🛒 **Haz tu pedido**: Simula pedidos y ve el desglose completo de precios
- 📊 **Simulador de mercado**: Ajusta parámetros y simula el comportamiento del mercado
- 💰 **Guerra de precios**: Simula estrategias competitivas durante 52 semanas
- ⚖️ **Regulación**: Evalúa el impacto de diferentes escenarios de política regulatoria
- 📥 **Descargas**: Exporta datos CSV y visualiza gráficos PNG

## Tecnologías

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Recharts (gráficos)
- React Router
- Lucide Icons

### Backend
- FastAPI
- Python 3.8+
- Pandas + NumPy
- Matplotlib

## Instalación Rápida

### Backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app:app --reload
```

### Frontend
```bash
npm install
npm run dev
```

## Uso

1. Inicia el backend en `http://localhost:8000`
2. Inicia el frontend en `http://localhost:5173`
3. Navega por las diferentes secciones usando el menú superior

## Documentación

- `REPLICATION_GUIDE.txt` - Guía completa de replicación
- `backend/README.md` - Documentación técnica del backend
- `DESIGN_REUSE_PLAN.md` - Plan de reutilización de diseño

## Estructura del Proyecto

```
DeliveryLabRD/
├── backend/          # API FastAPI
├── data/            # Datos y parámetros
├── output/          # Resultados y gráficos
├── src/             # Frontend React
└── REPLICATION_GUIDE.txt
```

## Modelo Económico

El sistema implementa un modelo de mercado de dos lados con:
- Elección de plataforma por usuarios (modelo logit)
- Adopción de plataformas por restaurantes
- Efectos de congestión en tiempos de entrega
- Elasticidad precio de la demanda
- Cálculo de bienestar del consumidor

## Licencia

Proyecto académico - Microeconomía II
