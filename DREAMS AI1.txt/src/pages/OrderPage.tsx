import { useState } from 'react'
import { callGPT } from '../lib/api'
import { useTerminal } from '../components/TerminalPanel'
import TerminalPanel from '../components/TerminalPanel'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import Select from '../components/Select'
import { ShoppingCart, CheckCircle, AlertCircle } from 'lucide-react'

interface OrderResponse {
  order_id: string
  platform: string
  base_subtotal_dop: number
  delivery_fee: number
  service_fee: number
  discount: number
  final_price: number
  commission_pct: number
  commission_amount: number
  restaurant_net: number
  timestamp: string
}

const OrderPage = () => {
  const [platform, setPlatform] = useState('uber_eats')
  const [baseSubtotal, setBaseSubtotal] = useState('')
  const [location, setLocation] = useState('centro')
  const [loading, setLoading] = useState(false)
  const [orderResult, setOrderResult] = useState<OrderResponse | null>(null)
  const [error, setError] = useState('')
  const [recentOrders, setRecentOrders] = useState<OrderResponse[]>([])

  // Map platform from UI to backend format
  const mapPlatform = (uiPlatform: string): string => {
    const mapping: Record<string, string> = {
      'uber_eats': 'uber_eats',
      'pedidosya': 'pedidosya',
      'Uber Eats': 'uber_eats',
      'PedidosYa': 'pedidosya',
    }
    return mapping[uiPlatform] || uiPlatform.toLowerCase().replace(' ', '_')
  }

  // Map location from UI to backend format
  const mapLocation = (uiLocation: string): string => {
    const mapping: Record<string, string> = {
      'centro': 'centro',
      'periferica': 'periferica',
      'Centro': 'centro',
      'Periférica': 'periferica',
      'Periferica': 'periferica',
      'urban': 'centro',
      'Urbana': 'centro',
    }
    return mapping[uiLocation] || 'centro'
  }

  const terminal = useTerminal()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setOrderResult(null)

    const inputs = {
      platform: mapPlatform(platform),
      base_subtotal_dop: parseFloat(baseSubtotal),
      location: mapLocation(location),
    }

    terminal.clear()
    const timestamp = new Date().toLocaleTimeString()
    terminal.log(`[${timestamp}] PEDIDO - Calculando desglose...`, 'PEDIDO')
    terminal.log(`Plataforma: ${platform}, Subtotal: RD$ ${baseSubtotal}, Ubicación: ${location}`, 'PEDIDO')

    const prompt = `Calcula el desglose del pedido:
- Plataforma: ${inputs.platform}
- Subtotal base: RD$ ${inputs.base_subtotal_dop}
- Ubicación: ${inputs.location}

Parámetros:
- Uber Eats: comisión 25%, delivery fee RD$ 50, service fee 10%
- PedidosYa: comisión 20%, delivery fee RD$ 45, service fee 8%
- Si ubicación es periférica: aplicar 20% descuento en delivery fee

Devuelve JSON con logs paso a paso, resultado completo y explicación económica.`

    try {
      const data = await callGPT('pedido', prompt)

      // Write logs from response
      if (data.logs && Array.isArray(data.logs)) {
        data.logs.forEach((log: string) => {
          terminal.log(log, 'PEDIDO')
        })
      }

      // Print JSON result
      if (data.result) {
        terminal.json('RESULTADO_PEDIDO', data.result)
        setOrderResult(data.result)
      }

      // Show explanation
      if (data.explanation) {
        terminal.log(`\n${data.explanation}`, 'EXPLICACION')
      }

      terminal.setStatus('ok')
      setRecentOrders(prev => data.result ? [data.result, ...prev.slice(0, 4)] : prev)
    } catch (err: any) {
      // Mostrar error detallado en terminal
      terminal.error(`Error: ${err.message || 'Error al crear el pedido'}`, 'PEDIDO')
      
      // Mostrar detalles completos si no es JSON
      if (err.url) {
        terminal.error(`URL: ${err.url}`, 'ERROR')
      }
      if (err.status) {
        terminal.error(`Status: ${err.status}`, 'ERROR')
      }
      if (err.body) {
        terminal.error(`Body: ${err.body}`, 'ERROR')
      }
      if (err.contentType) {
        terminal.error(`Content-Type: ${err.contentType}`, 'ERROR')
      }
      
      if (err.details) {
        terminal.error(`Detalles: ${JSON.stringify(err.details, null, 2)}`, 'ERROR')
      }
      
      if (err.requestId) {
        terminal.log(`Request ID: ${err.requestId}`, 'DEBUG')
      }
      
      terminal.setStatus('error')
      
      // Mostrar mensaje de error más descriptivo
      let errorMsg = err.message || 'Error al crear el pedido'
      if (err.message?.includes('not JSON') || err.body) {
        errorMsg = `Error: Respuesta no es JSON. Status: ${err.status || 'N/A'}, URL: ${err.url || 'N/A'}`
      } else if (err.message?.includes('OPENAI_API_KEY') || err.message?.includes('Missing')) {
        errorMsg = 'Configura OPENAI_API_KEY en Netlify'
      } else if (err.message?.includes('401') || err.message?.includes('invalid')) {
        errorMsg = 'API Key inválida. Verifica OPENAI_API_KEY en Netlify'
      } else if (err.message?.includes('Network') || err.message?.includes('fetch')) {
        errorMsg = 'Error de red. Verifica logs en Netlify'
      }
      
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecentOrders = async () => {
    try {
      // In a real app, you'd have an endpoint for this
      // For now, we'll just show the current order
    } catch (err) {
      console.error('Error fetching orders:', err)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="lg:w-2/3 lg:pr-6">
      
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-brand-light mb-2">Haz tu pedido</h1>
        <p className="text-brand-light/60">Simula un pedido y ve el desglose de precios</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Nuevo Pedido">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Select
                label="Plataforma"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                options={[
                  { value: 'uber_eats', label: 'Uber Eats' },
                  { value: 'pedidosya', label: 'PedidosYa' }
                ]}
              />

              <Input
                label="Subtotal Base (DOP)"
                type="number"
                step="0.01"
                min="0"
                value={baseSubtotal}
                onChange={(e) => setBaseSubtotal(e.target.value)}
                required
                placeholder="500.00"
              />

              <Select
                label="Ubicación"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                options={[
                  { value: 'centro', label: 'Centro' },
                  { value: 'periferica', label: 'Periférica' }
                ]}
              />

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Procesando...' : 'Calcular Pedido'}
              </Button>
            </form>

            {error && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center space-x-2 text-red-300">
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}
          </Card>

          {orderResult && (
            <Card title="Desglose del Pedido">
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-green-400 mb-4">
                  <CheckCircle size={20} />
                  <span className="font-semibold">Pedido creado exitosamente</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-brand-light/80">
                    <span>ID del Pedido:</span>
                    <span className="font-mono text-sm">{orderResult.order_id}</span>
                  </div>
                  <div className="flex justify-between text-brand-light/80">
                    <span>Plataforma:</span>
                    <span className="font-semibold capitalize">{orderResult.platform.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between text-brand-light/80">
                    <span>Subtotal Base:</span>
                    <span>RD$ {orderResult.base_subtotal_dop.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-brand-light/80">
                    <span>Tarifa de Entrega:</span>
                    <span>RD$ {orderResult.delivery_fee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-brand-light/80">
                    <span>Tarifa de Servicio:</span>
                    <span>RD$ {orderResult.service_fee.toFixed(2)}</span>
                  </div>
                  {orderResult.discount > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>Descuento:</span>
                      <span>-RD$ {orderResult.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-brand-light/20 pt-2 mt-2">
                    <div className="flex justify-between text-brand-light font-semibold text-lg">
                      <span>Precio Final:</span>
                      <span>RD$ {orderResult.final_price.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="border-t border-brand-light/20 pt-4 mt-4 space-y-2">
                    <div className="text-sm text-brand-light/60 mb-2">Detalles del Restaurante:</div>
                    <div className="flex justify-between text-brand-light/80">
                      <span>Comisión ({orderResult.commission_pct * 100}%):</span>
                      <span>RD$ {orderResult.commission_amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-brand-light font-semibold">
                      <span>Neto al Restaurante:</span>
                      <span className="text-brand-accent">RD$ {orderResult.restaurant_net.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        <div className="lg:col-span-1">
          <TerminalPanel />
        </div>
      </div>

      {orderResult && (
        <Card title="Pedidos Recientes" className="mt-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-brand-light/20">
                  <th className="text-left py-2 px-4 text-sm font-semibold text-brand-light/80">ID</th>
                  <th className="text-left py-2 px-4 text-sm font-semibold text-brand-light/80">Plataforma</th>
                  <th className="text-right py-2 px-4 text-sm font-semibold text-brand-light/80">Subtotal</th>
                  <th className="text-right py-2 px-4 text-sm font-semibold text-brand-light/80">Precio Final</th>
                  <th className="text-right py-2 px-4 text-sm font-semibold text-brand-light/80">Neto Rest.</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-brand-light/10">
                  <td className="py-2 px-4 text-sm font-mono text-brand-light/60">{orderResult.order_id}</td>
                  <td className="py-2 px-4 text-sm capitalize">{orderResult.platform.replace('_', ' ')}</td>
                  <td className="py-2 px-4 text-sm text-right">RD$ {orderResult.base_subtotal_dop.toFixed(2)}</td>
                  <td className="py-2 px-4 text-sm text-right font-semibold">RD$ {orderResult.final_price.toFixed(2)}</td>
                  <td className="py-2 px-4 text-sm text-right text-brand-accent">RD$ {orderResult.restaurant_net.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}
      </div>
      <div className="lg:w-1/3 lg:pl-6 mt-8 lg:mt-0">
        <TerminalPanel />
      </div>
    </div>
  )
}

export default OrderPage
