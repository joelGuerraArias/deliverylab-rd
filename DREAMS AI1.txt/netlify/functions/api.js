// Función única que maneja todas las rutas de la API
let OpenAI
try {
  OpenAI = require('openai')
} catch (e) {
  console.error('OpenAI SDK no encontrado, usando fetch nativo')
  OpenAI = null
}

exports.handler = async (event, context) => {
  const requestId = Date.now().toString(36) + Math.random().toString(36).substr(2)
  
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  }

  // Manejar preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }

  // Extraer ruta de event.path
  // Ejemplo: /.netlify/functions/api/order -> /order
  const path = event.path.replace('/.netlify/functions/api', '') || '/'
  const method = event.httpMethod

  console.log(`[${requestId}] ${method} ${path}`)

  // Routing
  if (path === '/health' && method === 'GET') {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true, message: 'API funcionando', requestId })
    }
  }

  // Todas las demás rutas requieren POST
  if (method !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        ok: false,
        error: `Method ${method} not allowed for ${path}`,
        requestId
      })
    }
  }

  // Verificar API key
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    console.error(`[${requestId}] ERROR: OPENAI_API_KEY no configurada`)
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        ok: false,
        error: 'Missing OPENAI_API_KEY',
        requestId,
        details: {
          status: 500,
          message: 'OPENAI_API_KEY no configurada en variables de entorno de Netlify'
        }
      })
    }
  }

  // Parsear body
  let body
  try {
    body = JSON.parse(event.body || '{}')
  } catch (e) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        ok: false,
        error: 'Invalid JSON in request body',
        requestId
      })
    }
  }

  // Construir prompt según la ruta
  let systemPrompt = ''
  let userPrompt = ''
  let outputFormat = {}

  switch (path) {
    case '/order':
      systemPrompt = `Eres un experto en microeconomía de plataformas de delivery. Calcula el desglose completo de un pedido.
Debes devolver SIEMPRE un JSON válido con esta estructura exacta:
{
  "logs": ["Paso 1: ...", "Paso 2: ...", ...],
  "result": {
    "order_id": "ORD-...",
    "platform": "uber_eats" | "pedidosya",
    "base_subtotal_dop": número,
    "delivery_fee": número,
    "service_fee": número,
    "discount": número,
    "final_price": número,
    "commission_pct": número,
    "commission_amount": número,
    "restaurant_net": número,
    "location": "centro" | "periferica",
    "timestamp": "ISO string"
  },
  "explanation": "Explicación en español para estudiantes de microeconomía"
}`
      userPrompt = `Calcula el desglose del pedido:
- Plataforma: ${body.platform || body.inputs?.platform || 'uber_eats'}
- Subtotal base: RD$ ${body.base_subtotal_dop || body.inputs?.base_subtotal_dop || 500}
- Ubicación: ${body.location || body.inputs?.location || 'centro'}

Parámetros:
- Uber Eats: comisión 25%, delivery fee RD$ 50, service fee 10%
- PedidosYa: comisión 20%, delivery fee RD$ 45, service fee 8%
- Si ubicación es periférica: aplicar 20% descuento en delivery fee

Devuelve JSON con logs paso a paso, resultado completo y explicación económica.`
      break

    case '/simulate':
      systemPrompt = `Eres un experto en simulación de mercados de dos lados (two-sided markets) para plataformas de delivery.
Debes devolver SIEMPRE un JSON válido con esta estructura:
{
  "logs": ["Semana 1: ...", "Semana 2: ...", ...],
  "result": {
    "results": [
      {
        "week": número,
        "shares": { "uber_eats": número, "pedidosya": número },
        "orders": { "uber_eats": número, "pedidosya": número },
        "prices": { "uber_eats": número, "pedidosya": número },
        "etas": { "uber_eats": número, "pedidosya": número },
        "profits": { "uber_eats": número, "pedidosya": número },
        "n_restaurants": { "uber_eats": número, "pedidosya": número },
        "welfare_proxy": número
      },
      ...
    ],
    "summary": {
      "final_share_uber": número,
      "final_share_pedidosya": número,
      "avg_welfare": número,
      "total_orders": número,
      "total_profit_uber": número,
      "total_profit_pedidosya": número
    }
  },
  "explanation": "Explicación en español sobre la dinámica del mercado"
}`
      const params = body.params || body.inputs || body
      userPrompt = `Simula un mercado de dos lados para ${params.weeks || 52} semanas con estos parámetros:
${JSON.stringify(params, null, 2)}

Modela:
- Elasticidades de precio
- Network effects
- Switching costs
- Congestión (ETA aumenta con pedidos)
- Participación de mercado dinámica

Genera resultados semana por semana y un resumen final.`
      break

    case '/price-war':
      systemPrompt = `Eres un experto en competencia estratégica y guerra de precios en mercados de plataformas.
Debes devolver SIEMPRE un JSON válido:
{
  "logs": ["Semana 1: ...", ...],
  "result": {
    "results": [
      {
        "week": número,
        "share_uber": número,
        "share_pedidosya": número,
        "avg_price_uber": número,
        "avg_price_pedidosya": número,
        "profit_uber": número,
        "profit_pedidosya": número,
        "orders_uber": número,
        "orders_pedidosya": número
      },
      ...
    ],
    "summary": {
      "final_share_uber": número,
      "final_share_pedidosya": número,
      "total_profit_uber": número,
      "total_profit_pedidosya": número,
      "winner": "uber_eats" | "pedidosya"
    }
  },
  "explanation": "Explicación sobre la guerra de precios y el ganador"
}`
      const warInputs = body.inputs || body
      userPrompt = `Ejecuta una guerra de precios de ${warInputs.weeks || 52} semanas con estrategia: ${warInputs.strategy || 'balanced'}.

Estrategias:
- balanced: descuentos moderados
- high_coupons: descuentos agresivos
- high_commission: alta comisión, sin descuentos

Simula la competencia estratégica y declara el ganador basado en participación final y beneficios totales.`
      break

    case '/policy':
      systemPrompt = `Eres un experto en análisis de políticas regulatorias en mercados de plataformas.
Debes devolver SIEMPRE un JSON válido:
{
  "logs": ["[Baseline] ...", "[Escenario] ...", ...],
  "result": {
    "baseline": {
      "results": [...],
      "summary": {...}
    },
    "scenario": {
      "results": [...],
      "summary": {...}
    },
    "delta": {
      "share_uber_delta": número,
      "share_pedidosya_delta": número,
      "welfare_delta": número,
      "avg_price_delta": número
    }
  },
  "explanation": "Explicación sobre el impacto de la política regulatoria"
}`
      const policyInputs = body.inputs || body
      userPrompt = `Analiza el escenario de política: ${policyInputs.scenario || policyInputs.scenarioId || 'cap_commission_20'}

Escenarios:
- cap_commission_20: límite de comisión al 20%
- fee_transparency: mayor transparencia de tarifas
- data_portability: portabilidad de datos (reduce switching costs)
- no_exclusivity: sin exclusividad
- peripheral_subsidy: subsidio periférico

Parámetros baseline:
${JSON.stringify(policyInputs.baseline_params || policyInputs.baselineParams || {}, null, 2)}

Compara baseline vs escenario y calcula deltas durante ${policyInputs.weeks || 52} semanas.`
      break

    default:
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({
          ok: false,
          error: `Route ${path} not found`,
          requestId,
          availableRoutes: ['/health', '/order', '/simulate', '/price-war', '/policy']
        })
      }
  }

  // Llamar a OpenAI
  try {
    let content

    if (OpenAI) {
      // Usar SDK de OpenAI
      const openai = new OpenAI({ apiKey })
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.7,
        max_tokens: 4000
      })
      content = completion.choices[0]?.message?.content || '{}'
      console.log(`[${requestId}] OpenAI SDK response recibida`)
    } else {
      // Fallback a fetch
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
          max_tokens: 4000
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: { message: 'Unknown error' } }))
        console.error(`[${requestId}] ERROR OpenAI fetch:`, response.status, errorData)
        return {
          statusCode: response.status,
          headers,
          body: JSON.stringify({
            ok: false,
            error: errorData.error?.message || 'Error calling OpenAI API',
            requestId,
            details: {
              status: response.status,
              message: errorData.error?.message || 'Unknown error',
              type: 'openai_api_error'
            }
          })
        }
      }

      const data = await response.json()
      content = data.choices[0]?.message?.content || '{}'
      console.log(`[${requestId}] OpenAI fetch response recibida`)
    }

    // Parsear JSON de respuesta
    let parsedResponse
    try {
      parsedResponse = JSON.parse(content)
      console.log(`[${requestId}] JSON parseado exitosamente`)
    } catch (parseError) {
      console.error(`[${requestId}] ERROR parseando JSON:`, parseError.message)
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        try {
          parsedResponse = JSON.parse(jsonMatch[0])
          console.log(`[${requestId}] JSON extraído del texto`)
        } catch (e2) {
          return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
              ok: false,
              error: 'Error al parsear respuesta de OpenAI',
              requestId,
              details: {
                status: 500,
                message: 'Invalid JSON response from OpenAI',
                rawContent: content.substring(0, 200)
              }
            })
          }
        }
      } else {
        parsedResponse = { text: content, logs: ['Respuesta recibida como texto plano'] }
      }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ...parsedResponse,
        requestId
      })
    }

  } catch (error) {
    console.error(`[${requestId}] ERROR general:`, error)
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        ok: false,
        error: error.message || 'Error processing request',
        requestId,
        details: {
          status: 500,
          message: error.message || 'Unknown error',
          type: error.type || 'server_error'
        }
      })
    }
  }
}
