# Guía de Deploy en Netlify

## ✅ Cambios Realizados

- ✅ Eliminado FastAPI y localhost
- ✅ Función única: `netlify/functions/gpt.js`
- ✅ Usa OpenAI SDK con `process.env.OPENAI_API_KEY`
- ✅ Manejo de errores detallado con `requestId` para debugging
- ✅ Frontend muestra errores específicos

## 🚀 Pasos para Deploy

### 1. Build del Proyecto

```bash
npm run build
```

Esto genera la carpeta `dist/` con el frontend listo.

### 2. Subir a Netlify

**Opción A: Drag & Drop**
1. Ve a [Netlify Drop](https://app.netlify.com/drop)
2. Arrastra la carpeta `dist/` al navegador
3. Netlify la desplegará automáticamente

**Opción B: Git**
1. Sube tu proyecto a GitHub/GitLab
2. Conecta el repositorio en Netlify
3. Configura:
   - Build command: `npm run build`
   - Publish directory: `dist`

### 3. ⚠️ IMPORTANTE: Configurar Variables de Entorno

1. En Netlify, ve a tu sitio
2. Ve a **Site settings** → **Environment variables**
3. Agrega:
   ```
   OPENAI_API_KEY = tu_api_key_aqui
   ```
   **⚠️ Usa una API key NUEVA** (revoca la anterior si la expusiste)

4. (Opcional) Agrega:
   ```
   OPENAI_MODEL = gpt-4o-mini
   ```

### 4. Verificar Funciones

Netlify detectará automáticamente las funciones en `netlify/functions/`:
- `gpt.js` → disponible en `/.netlify/functions/gpt`

### 5. Probar el Deploy

1. Ve a tu sitio en Netlify
2. Abre la consola del navegador (F12)
3. Intenta "Calcular Pedido"
4. Si hay error, revisa:
   - **Netlify → Logs & metrics → Functions** (ve los logs detallados)
   - El terminal mostrará el error específico con `requestId`

## 🔍 Debugging de Errores

### Error: "OPENAI_API_KEY no configurada"

**Causa**: No configuraste la variable de entorno en Netlify.

**Solución**:
1. Ve a Netlify → Site settings → Environment variables
2. Agrega `OPENAI_API_KEY` con tu API key
3. **Redeploy** el sitio (Settings → Build & deploy → Trigger deploy)

### Error: "401 invalid_api_key"

**Causa**: La API key es inválida o fue revocada.

**Solución**:
1. Ve a [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Crea una nueva API key
3. Actualiza `OPENAI_API_KEY` en Netlify
4. Redeploy

### Error: "Unknown error"

**Causa**: Error genérico (ver logs detallados).

**Solución**:
1. Ve a Netlify → Logs & metrics → Functions
2. Busca el `requestId` que aparece en el error
3. Revisa el log completo para ver el error real
4. Los errores comunes:
   - `Missing OPENAI_API_KEY` → Configurar variable de entorno
   - `Cannot find module 'openai'` → Instalar dependencias en `netlify/functions/`
   - `Network error` → Verificar conexión o tiempo de espera

### Ver Logs en Tiempo Real

1. En Netlify, ve a **Logs & metrics**
2. Click en **Functions**
3. Busca logs que comienzan con `[requestId]` para seguir cada request

## 📋 Checklist de Verificación

- [ ] Build completado (`dist/` existe)
- [ ] Proyecto subido a Netlify
- [ ] `OPENAI_API_KEY` configurada en Netlify
- [ ] Redeploy ejecutado después de configurar variables
- [ ] Sitio accesible sin errores en consola
- [ ] Botón "Calcular Pedido" funciona
- [ ] Terminal muestra logs en tiempo real

## 🎯 Estructura Final

```
proyecto/
├── dist/                    # Frontend build (subir a Netlify)
├── netlify/
│   ├── functions/
│   │   ├── gpt.js          # Función única con OpenAI
│   │   └── package.json    # Dependencias de funciones
├── netlify.toml            # Configuración Netlify
└── src/                    # Código fuente (no necesario en Netlify)
```

## 💡 Notas Importantes

1. **API Key**: NUNCA la pongas en el código. Siempre usa variables de entorno.
2. **Redeploy**: Después de cambiar variables de entorno, debes hacer redeploy.
3. **Logs**: Los logs incluyen `requestId` para facilitar el debugging.
4. **Funciones**: Netlify detecta automáticamente funciones en `netlify/functions/`.

## 🆘 Soporte

Si el error persiste:
1. Verifica los logs en Netlify (Functions logs)
2. Copia el `requestId` del error
3. Busca ese `requestId` en los logs para ver el error completo
4. El error real estará en los logs de Netlify, no solo en el navegador
