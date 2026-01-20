# Deploy Frontend a Netlify (Manual)

Esta guía explica cómo hacer deploy manual del frontend a Netlify usando drag & drop. El frontend funcionará 100% online desde cualquier computadora.

## Prerrequisitos

1. ✅ Tener el backend desplegado en Render (o similar) y obtener su URL
   - Ejemplo: `https://deliverylab-rd-backend.onrender.com`
2. ✅ Tener Node.js instalado en tu computadora
3. ✅ Tener una cuenta en Netlify (gratis)

## Paso 1: Obtener la URL del Backend

Antes de construir el frontend, necesitas la URL de tu backend desplegado:

1. Ve a tu servicio en Render
2. Copia la URL (algo como: `https://tu-backend.onrender.com`)
3. **NO incluyas** `/` al final

## Paso 2: Construir el Frontend

Tienes dos opciones:

### Opción A: Usando el Script Automático (Recomendado)

```bash
API_BASE_URL="https://tu-backend.onrender.com" node scripts/build-netlify.js
```

Este script:
- Actualiza `public/config.js` con tu URL del backend
- Ejecuta `npm run build`
- Genera la carpeta `dist/` lista para subir

### Opción B: Manual

1. **Instalar dependencias** (si no lo has hecho):
   ```bash
   npm install
   ```

2. **Configurar la URL del backend** antes del build:
   
   Edita `public/config.js` y cambia:
   ```js
   window.__APP_CONFIG__ = {
     API_BASE_URL: "https://tu-backend.onrender.com"
   };
   ```

3. **Construir el frontend**:
   ```bash
   npm run build
   ```

4. **Verificar que config.js esté en dist/**:
   - Abre `dist/config.js`
   - Verifica que tenga la URL correcta del backend

## Paso 3: Subir a Netlify

1. Ve a [Netlify Drop](https://app.netlify.com/drop) (o arrastra desde el dashboard)

2. **Arrastra y suelta la carpeta `dist/` completa**
   - Ubicación: `C:\Users\xxthe\OneDrive\Desktop\projecto  max\DREAMS AI1.txt\dist\`
   - Asegúrate de arrastrar la carpeta completa, no solo los archivos dentro

3. Espera a que termine el deploy (unos segundos)

4. Netlify te dará una URL como: `https://random-name-123.netlify.app`

## Paso 4: Verificar que Funciona

### Verificar Backend

1. Abre la URL de tu backend en el navegador:
   ```
   https://tu-backend.onrender.com/health
   ```
2. Deberías ver: `{"ok": true, "status": "healthy", ...}`

### Verificar Frontend

1. Abre la URL de Netlify en tu navegador
2. Verifica que:
   - ✅ No aparezca el banner amarillo de "Backend no configurado"
   - ✅ En la página "Descargas / Replicación" muestre la URL correcta del backend
   - ✅ El estado del backend muestre "Conectado" (verde)
   - ✅ Puedas crear un pedido o ejecutar una simulación sin errores

### Probar desde Otra Computadora

1. Abre la URL de Netlify desde cualquier dispositivo
2. La aplicación debe funcionar sin necesidad de configurar nada localmente

## Configuración de Routing (SPA)

El archivo `public/_redirects` ya está incluido y configurado para que React Router funcione correctamente. Netlify lo detectará automáticamente.

## Actualizar Backend URL Sin Rebuild

Si necesitas cambiar la URL del backend después del deploy:

### Método 1: Editar en Netlify (Sin Rebuild)

1. Ve a tu sitio en Netlify
2. Ve a "Site settings" > "File browser"
3. Busca y edita `config.js`
4. Cambia `API_BASE_URL: ""` por tu nueva URL
5. Guarda

**Ventaja**: No necesitas hacer rebuild ni redeploy.

### Método 2: Rebuild y Redeploy

1. Edita `public/config.js` con la nueva URL
2. Ejecuta `npm run build`
3. Sube la nueva carpeta `dist/` a Netlify

## Troubleshooting

### Error: Banner amarillo "Backend no configurado"

**Causa**: `config.js` tiene `API_BASE_URL: ""` o apunta a localhost

**Solución**:
1. Edita `dist/config.js` en Netlify (File browser)
2. O haz rebuild con la URL correcta

### Error: "Backend no disponible" (rojo)

**Causa**: El backend no está corriendo o la URL es incorrecta

**Solución**:
1. Verifica que el backend esté desplegado en Render
2. Verifica que la URL en `config.js` sea correcta (sin `/` al final)
3. Verifica que el backend tenga CORS configurado para tu dominio de Netlify

### Error: "404 en rutas" (página no encontrada al navegar)

**Causa**: `_redirects` no está funcionando

**Solución**:
1. Verifica que `dist/_redirects` contenga: `/* /index.html 200`
2. Si falta, agrega el archivo manualmente en Netlify

### La app no carga

**Solución**:
1. Abre la consola del navegador (F12) y busca errores
2. Verifica que todos los archivos en `dist/` se hayan subido correctamente
3. Verifica que `dist/index.html` exista y tenga el contenido correcto

### CORS Error en la Consola

**Causa**: El backend no permite tu dominio de Netlify

**Solución**:
1. Ve a Render y agrega tu dominio de Netlify en `FRONTEND_ORIGIN`
2. Ejemplo: `FRONTEND_ORIGIN=https://tu-sitio.netlify.app`
3. Reinicia el servicio en Render

## Variables de Entorno en Netlify (No Recomendado)

**Nota**: Con drag & drop, las variables de entorno de Netlify **NO se aplican** porque no hay proceso de build en Netlify.

Si necesitas usar variables de entorno, debes:
1. Usar Netlify CLI o Git integration (no drag & drop)
2. O usar `config.js` (método recomendado para drag & drop)

## Resumen Rápido

```bash
# 1. Build con URL del backend
API_BASE_URL="https://tu-backend.onrender.com" node scripts/build-netlify.js

# 2. Arrastrar dist/ a Netlify Drop

# 3. ¡Listo! Funciona desde cualquier computadora
```

## Verificación Final

✅ Backend desplegado en Render  
✅ Frontend desplegado en Netlify  
✅ `config.js` tiene la URL correcta del backend  
✅ No aparece banner de "Backend no configurado"  
✅ La app funciona desde cualquier dispositivo  
✅ Health check del backend responde correctamente  

Si todo está ✅, tu aplicación está 100% online y funcionando desde cualquier computadora.
