# Deploy Backend a Render

Esta guía explica cómo desplegar el backend FastAPI en Render para que funcione 100% online y sea accesible desde cualquier computadora.

## Prerrequisitos

1. ✅ Tener una cuenta en [Render](https://render.com) (gratis)
2. ✅ Tener el código del backend en un repositorio Git (GitHub, GitLab, etc.)
3. ✅ Tener la URL de tu frontend en Netlify (o saber que la tendrás después)

## Paso 1: Preparar el Repositorio

Asegúrate de que tu repositorio tenga:

- ✅ `backend/` con todos los archivos del backend
- ✅ `backend/requirements.txt`
- ✅ `backend/start.sh` (ya incluido)
- ✅ `backend/app.py`
- ✅ `backend/config.py`
- ✅ Todos los demás archivos del backend

## Paso 2: Crear un Nuevo Web Service en Render

1. Ve a tu [Dashboard de Render](https://dashboard.render.com)
2. Click en **"New +"** > **"Web Service"**
3. Conecta tu repositorio (GitHub/GitLab/Bitbucket)
4. Selecciona el repositorio que contiene el backend

## Paso 3: Configurar el Servicio

### Configuración Básica

- **Name**: `deliverylab-rd-backend` (o el nombre que prefieras)
- **Environment**: `Python 3`
- **Region**: Elige la región más cercana a tus usuarios
- **Branch**: `main` (o la rama que uses)
- **Root Directory**: `backend` ⚠️ **IMPORTANTE!**
- **Runtime**: `Python 3`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `bash start.sh` o `./start.sh`

### Variables de Entorno

Agrega estas variables de entorno en Render (sección "Environment"):

#### 1. FRONTEND_ORIGIN (Requerido)

**Valor**: URL de tu frontend en Netlify
- Ejemplo: `https://deliverylab-rd.netlify.app`
- Si tienes múltiples dominios, sepáralos por comas:
  ```
  https://app.netlify.app,https://www.tudominio.com
  ```

**Descripción**: Permite que el frontend haga requests al backend (CORS)

**⚠️ IMPORTANTE**: 
- NO incluyas `/` al final
- Usa `https://` (no `http://`)
- Si aún no tienes el frontend desplegado, puedes agregarlo después y reiniciar el servicio

#### 2. PORT (Opcional)

- Render lo establece automáticamente
- No necesitas configurarlo manualmente
- El script `start.sh` ya lo maneja

## Paso 4: Desplegar

1. Click en **"Create Web Service"**
2. Render comenzará a construir y desplegar tu backend
3. Espera a que termine (puede tomar 2-5 minutos la primera vez)
4. Una vez listo, Render te dará una URL como: 
   ```
   https://deliverylab-rd-backend.onrender.com
   ```

**⚠️ IMPORTANTE**: Guarda esta URL, la necesitarás para configurar el frontend.

## Paso 5: Verificar el Deploy

### Health Check

1. Abre la URL de Render en tu navegador
2. Agrega `/health` al final:
   ```
   https://tu-backend.onrender.com/health
   ```
3. Deberías ver:
   ```json
   {
     "ok": true,
     "status": "healthy",
     "timestamp": "2024-01-17T20:30:00.123456"
   }
   ```

### Verificar CORS

1. Abre la consola del navegador (F12)
2. Ve a la pestaña "Network"
3. Intenta hacer una petición desde tu frontend
4. Si hay errores de CORS, verifica que `FRONTEND_ORIGIN` tenga la URL correcta

## Paso 6: Configurar el Frontend

Una vez que tengas la URL del backend:

1. Edita `dist/config.js` en tu frontend (antes de subir a Netlify):
   ```js
   window.__APP_CONFIG__ = {
     API_BASE_URL: "https://tu-backend.onrender.com"
   };
   ```

2. O usa el script de build:
   ```bash
   API_BASE_URL="https://tu-backend.onrender.com" node scripts/build-netlify.js
   ```

## Configuración de CORS

El backend lee `FRONTEND_ORIGIN` de las variables de entorno. Asegúrate de:

1. ✅ Agregar tu dominio de Netlify en `FRONTEND_ORIGIN`
2. ✅ NO incluir `/` al final de la URL
3. ✅ Usar `https://` (no `http://`)
4. ✅ Si tienes múltiples dominios, separarlos por comas:
   ```
   https://app.netlify.app,https://www.tudominio.com
   ```

### Cómo Actualizar CORS Después del Deploy

1. Ve a tu servicio en Render
2. Click en "Environment"
3. Edita `FRONTEND_ORIGIN` y agrega/actualiza la URL
4. Guarda los cambios
5. Render reiniciará automáticamente el servicio

## Troubleshooting

### Error: "Module not found"

**Causa**: `Root Directory` no está configurado como `backend`

**Solución**:
1. Ve a "Settings" > "Build & Deploy"
2. Cambia "Root Directory" a `backend`
3. Guarda y redeploy

### Error: "Port already in use"

**Causa**: El script no está usando la variable `PORT`

**Solución**:
- Verifica que `start.sh` use `${PORT:-8000}`
- Ya está configurado correctamente en el archivo incluido

### Error de CORS en el frontend

**Causa**: `FRONTEND_ORIGIN` no tiene la URL correcta de Netlify

**Solución**:
1. Verifica que `FRONTEND_ORIGIN` tenga exactamente la URL de Netlify
2. Asegúrate de que no tenga `/` al final
3. Verifica que use `https://` (no `http://`)
4. Reinicia el servicio después de cambiar la variable

### El backend se duerme (Free Tier)

**Causa**: Render pone a dormir servicios gratuitos después de 15 minutos de inactividad

**Solución**:
- La primera petición después de dormir puede tardar 30-60 segundos
- Considera usar un servicio de "ping" para mantenerlo activo
- O actualiza a un plan de pago ($7/mes) para que esté siempre activo

### Health check falla

**Causa**: El servicio no está corriendo correctamente

**Solución**:
1. Ve a "Logs" en Render
2. Busca errores en los logs
3. Verifica que todas las dependencias estén instaladas
4. Verifica que `start.sh` tenga permisos de ejecución

### Error: "No such file or directory: data/"

**Causa**: Los directorios no se crean automáticamente

**Solución**:
- El código ya crea `data/` y `output/` automáticamente al iniciar
- Si persiste, verifica los logs para ver el error exacto

## Actualizar el Deploy

Cada vez que hagas push a tu repositorio, Render automáticamente:

1. ✅ Detecta los cambios
2. ✅ Reconstruye el servicio
3. ✅ Redespliega

Puedes ver el progreso en el dashboard de Render.

## Logs

Para ver los logs del backend:

1. Ve a tu servicio en Render
2. Click en **"Logs"**
3. Verás logs en tiempo real

Los logs muestran:
- Errores de inicio
- Requests recibidos
- Errores de la aplicación

## Costos

- **Free Tier**: Gratis, pero el servicio se duerme después de 15 min de inactividad
- **Starter**: $7/mes - Siempre activo, mejor para producción

## Estructura de URLs

Una vez desplegado, tendrás:

- **Backend API**: `https://tu-backend.onrender.com`
- **Health Check**: `https://tu-backend.onrender.com/health`
- **API Docs**: `https://tu-backend.onrender.com/docs` (Swagger UI)
- **Frontend**: `https://tu-sitio.netlify.app` (configurado por separado)

## Verificación Final

✅ Backend desplegado en Render  
✅ Health check responde `{"ok": true}`  
✅ `FRONTEND_ORIGIN` configurado con la URL de Netlify  
✅ Frontend configurado con la URL del backend  
✅ No hay errores de CORS  
✅ La aplicación funciona desde cualquier computadora  

Si todo está ✅, tu backend está 100% online y funcionando.

## Alternativas a Render

Si prefieres otra plataforma:

- **Railway**: Similar a Render, también tiene free tier
- **Fly.io**: Buena opción, más complejo de configurar
- **Heroku**: Ya no tiene free tier, pero es muy estable
- **PythonAnywhere**: Especializado en Python, fácil de usar

La configuración es similar, solo cambia cómo se establecen las variables de entorno.
