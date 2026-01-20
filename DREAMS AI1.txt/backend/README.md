# DeliveryLab RD Backend

Backend FastAPI para simulación de mercado de plataformas de delivery de dos lados.

## 🚀 Inicio Rápido (Un Clic)

### Windows
**Simplemente haz doble clic en: `run_backend.bat`**

El script automáticamente:
- Verifica que Python esté instalado
- Crea un entorno virtual si no existe
- Instala todas las dependencias
- Inicia el servidor en http://127.0.0.1:8000

### Mac/Linux
**Ejecuta en terminal:**
```bash
chmod +x run_backend.sh
./run_backend.sh
```

## 📋 Instalación Manual (Si es Necesario)

1. Crear un entorno virtual (recomendado):
```bash
python -m venv venv
```

2. Activar el entorno virtual:
```bash
# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate
```

3. Instalar dependencias:
```bash
pip install -r requirements.txt
```

4. Ejecutar el servidor:
```bash
python -m uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

El servidor estará disponible en `http://127.0.0.1:8000`

## 🔍 Verificar que Funciona

Abre en tu navegador:
- **Health Check**: http://127.0.0.1:8000/health
- **Documentación API**: http://127.0.0.1:8000/docs

Deberías ver `{"ok": true}` en el health check.

## 📡 Endpoints

### Health Check
```
GET /health
Response: { "ok": true, "status": "healthy", "timestamp": "..." }
```

### Crear Pedido
```
POST /api/order
Body:
{
  "platform": "uber_eats" | "pedidosya",
  "base_subtotal_dop": 500.0,
  "location": "centro" | "periferica"
}
```

### Simular Mercado
```
POST /api/simulate
Body: {
  "weeks": 52,
  "base_orders": 1000.0,
  "base_price": 500.0,
  "alpha_eta": 0.5,
  "beta_u": 0.3,
  "beta_r": 0.4,
  "lambda_choice": 1.0,
  "switching_cost_s": 0.2,
  "epsilon_price": 1.5,
  "eta0": 30.0,
  "phi_congestion": 0.1,
  "riders_uber": 200.0,
  "riders_pedidosya": 150.0,
  "commission_uber": 0.25,
  "commission_pedidosya": 0.20,
  "delivery_fee_uber": 50.0,
  "delivery_fee_pedidosya": 45.0,
  "service_fee_uber": 0.10,
  "service_fee_pedidosya": 0.08
}
```

### Simular Política
```
POST /api/policy
Body: {
  "scenario": "cap_commission_20" | "fee_transparency" | "data_portability" | "no_exclusivity" | "peripheral_subsidy",
  "baseline_params": { ... },
  "weeks": 52
}
```

### Exportar Datos
```
GET /api/export/orders  # Descarga orders.csv
GET /api/export/results # Descarga results.csv
```

## 🔧 Solución de Problemas

### Error: "Puerto 8000 ya está en uso"
**Solución:**
1. Cierra otras instancias del backend
2. O cambia el puerto en `run_backend.bat`:
   ```
   python -m uvicorn app:app --reload --host 127.0.0.1 --port 8001
   ```
3. Actualiza `VITE_API_BASE_URL` en el frontend si cambias el puerto

### Error: "uvicorn no se encuentra"
**Solución:**
1. Asegúrate de que el entorno virtual esté activado
2. Reinstala las dependencias:
   ```bash
   pip install -r requirements.txt
   ```

### Error: "No module named 'backend'"
**Solución:**
- Este error no debería ocurrir con los scripts automáticos
- Si ocurre, asegúrate de ejecutar desde el directorio `backend/`
- Los imports están configurados para ejecutarse desde `backend/`

### Error: "Python no está instalado"
**Solución:**
1. Descarga Python 3.8+ desde https://www.python.org/downloads/
2. Durante la instalación, marca "Add Python to PATH"
3. Reinicia la terminal y vuelve a intentar

### Error de CORS en el frontend
**Solución:**
- El backend ya tiene CORS configurado para permitir todos los orígenes
- Si persiste, verifica que el backend esté corriendo en `127.0.0.1:8000`
- Verifica que el frontend esté usando la URL correcta en `.env`

### El servidor no responde
**Solución:**
1. Verifica que no haya errores en la consola del backend
2. Prueba abrir http://127.0.0.1:8000/health en el navegador
3. Verifica que el firewall no esté bloqueando el puerto 8000

## 📝 Ejemplos con cURL

### Crear un pedido
```bash
curl -X POST http://127.0.0.1:8000/api/order \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "uber_eats",
    "base_subtotal_dop": 500.0,
    "location": "centro"
  }'
```

### Ejecutar simulación
```bash
curl -X POST http://127.0.0.1:8000/api/simulate \
  -H "Content-Type: application/json" \
  -d '{
    "weeks": 52,
    "base_orders": 1000.0,
    "base_price": 500.0
  }'
```

## 🏗️ Modelo Económico

El modelo implementa un mercado de dos lados con:

- **Usuarios**: Eligen plataforma usando modelo logit basado en precio, ETA, número de restaurantes, y costo de cambio
- **Restaurantes**: Adoptan plataformas basado en número de usuarios y comisiones
- **Pedidos**: Dependen de participación de mercado y elasticidad precio
- **ETA**: Incluye efectos de congestión basados en utilización de riders

### Parámetros Clave

- `alpha_eta`: Sensibilidad de usuarios al tiempo de entrega
- `beta_u`: Sensibilidad de usuarios al número de restaurantes
- `beta_r`: Sensibilidad de restaurantes al número de usuarios
- `lambda_choice`: Parámetro de elección (mayor = más sensible a diferencias)
- `switching_cost_s`: Costo de cambiar de plataforma
- `epsilon_price`: Elasticidad precio de la demanda
- `phi_congestion`: Factor de congestión para ETA

## 📦 Reproducibilidad

Los parámetros por defecto se cargan desde `data/seed_params.json`. Los resultados de simulación se guardan en:
- `data/orders.csv`: Historial de pedidos
- `output/results.csv`: Resultados de simulaciones
- `output/*.png`: Gráficos generados

## 🔒 CORS

El backend está configurado para permitir requests desde:
- http://localhost:5173 (Vite default)
- http://127.0.0.1:5173
- Todos los orígenes (desarrollo)

## 📚 Notas

- El modelo usa iteración de punto fijo para encontrar equilibrio de mercado
- Los gráficos se generan automáticamente después de cada simulación
- CORS está configurado para permitir requests desde el frontend local
