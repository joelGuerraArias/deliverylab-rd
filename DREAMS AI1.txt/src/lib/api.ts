// API client - Usa /.netlify/functions/api
const BASE = "/.netlify/functions/api"

export async function callGPT(module: 'pedido' | 'simulador' | 'guerra' | 'regulacion' | 'descargas', promptOrData: string) {
  // Mapear módulos a rutas
  let route = '/order'
  let body: any

  switch (module) {
    case 'pedido':
      route = '/order'
      // Intentar parsear como JSON, sino usar como string y extraer
      try {
        body = JSON.parse(promptOrData)
      } catch {
        // Si no es JSON, extraer del prompt
        const orderMatch = promptOrData.match(/Plataforma: (.+?)[\n-]/)
        const subtotalMatch = promptOrData.match(/Subtotal base: RD\$ (.+?)[\n-]/)
        const locationMatch = promptOrData.match(/Ubicación: (.+?)(?:[\n-]|$)/)
        body = {
          platform: orderMatch ? orderMatch[1].trim() : 'uber_eats',
          base_subtotal_dop: subtotalMatch ? parseFloat(subtotalMatch[1].trim()) : 500,
          location: locationMatch ? locationMatch[1].trim() : 'centro'
        }
      }
      break
    case 'simulador':
      route = '/simulate'
      // Intentar parsear como JSON, sino extraer del prompt
      try {
        const parsed = JSON.parse(promptOrData)
        body = { params: parsed }
      } catch {
        // Extraer parámetros del prompt o usar defaults
        body = { params: { weeks: 52, base_orders: 1000 } }
      }
      break
    case 'guerra':
      route = '/price-war'
      try {
        const parsed = JSON.parse(promptOrData)
        body = parsed
      } catch {
        const strategyMatch = promptOrData.match(/estrategia: (.+?)(?:[\n.]|$)/i)
        const weeksMatch = promptOrData.match(/(\d+) semanas/)
        body = {
          strategy: strategyMatch ? strategyMatch[1].trim() : 'balanced',
          weeks: weeksMatch ? parseInt(weeksMatch[1]) : 52
        }
      }
      break
    case 'regulacion':
      route = '/policy'
      try {
        const parsed = JSON.parse(promptOrData)
        body = parsed
      } catch {
        const scenarioMatch = promptOrData.match(/escenario de política: (.+?)(?:[\n-]|$)/i)
        body = {
          scenario: scenarioMatch ? scenarioMatch[1].trim() : 'cap_commission_20',
          baseline_params: {},
          weeks: 52
        }
      }
      break
    case 'descargas':
      // Para descargas, usar /order como fallback
      route = '/order'
      try {
        const parsed = JSON.parse(promptOrData)
        body = { ...parsed, type: 'downloads' }
      } catch {
        body = { type: 'downloads' }
      }
      break
  }

  const response = await fetch(`${BASE}${route}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body)
  })

  // Manejo de errores real - verificar si es JSON
  const contentType = response.headers.get('content-type')
  let responseText = ''
  let errorData

  try {
    responseText = await response.text()
    
    // Si no es JSON, mostrar error detallado
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error(`Response is not JSON. Content-Type: ${contentType || 'unknown'}`)
    }

    errorData = JSON.parse(responseText)
  } catch (e) {
    // Error al parsear - mostrar detalles completos
    const error = new Error(`Invalid response format. Status: ${response.status}, URL: ${response.url}, Body: ${responseText.substring(0, 500)}`)
    ;(error as any).status = response.status
    ;(error as any).url = response.url
    ;(error as any).body = responseText.substring(0, 500)
    ;(error as any).contentType = contentType
    throw error
  }

  if (!response.ok || errorData.ok === false) {
    // Construir mensaje de error detallado
    let errorMessage = errorData.error || errorData.message || `HTTP ${response.status}`
    
    if (errorData.details) {
      errorMessage += ` (${errorData.details.message || errorData.details.status || ''})`
    }
    
    if (errorData.requestId) {
      errorMessage += ` [ID: ${errorData.requestId}]`
    }

    const error = new Error(errorMessage)
    ;(error as any).status = response.status
    ;(error as any).details = errorData.details
    ;(error as any).requestId = errorData.requestId
    ;(error as any).url = response.url
    throw error
  }

  return errorData
}

// Re-export for compatibility
export const apiGet = callGPT
export const apiPost = callGPT
export const checkHealth = async () => {
  try {
    const response = await fetch(`${BASE}/health`)
    const data = await response.json()
    return data.ok === true
  } catch {
    return false
  }
}
export const API_BASE_URL = BASE
