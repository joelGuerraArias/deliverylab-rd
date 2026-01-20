import { useState } from 'react'
import { callGPT } from '../lib/api'
import { useTerminal } from '../components/TerminalPanel'
import TerminalPanel from '../components/TerminalPanel'
import Card from '../components/Card'
import Button from '../components/Button'
import Select from '../components/Select'
import KPICard from '../components/KPICard'
import { TrendingUp, DollarSign, BarChart3 } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

interface WeeklyResult {
  week: number
  share_uber: number
  share_pedidosya: number
  orders_uber: number
  orders_pedidosya: number
  avg_price_uber: number
  avg_price_pedidosya: number
  profit_uber: number
  profit_pedidosya: number
}

interface SimulateResponse {
  results: WeeklyResult[]
  summary: {
    final_share_uber: number
    final_share_pedidosya: number
    total_profit_uber: number
    total_profit_pedidosya: number
  }
}

const PriceWarPage = () => {
  const [strategy, setStrategy] = useState('balanced')
  const [weeks, setWeeks] = useState(52)
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SimulateResponse | null>(null)
  const [error, setError] = useState('')
  const terminal = useTerminal()

  const handleSimulate = async () => {
    setLoading(true)
    setError('')
    setResults(null)

    terminal.clear()
    const timestamp = new Date().toLocaleTimeString()
    terminal.log(`[${timestamp}] GUERRA - Ejecutando guerra de precios`, 'GUERRA')
    terminal.log(`Estrategia: ${strategy}, Semanas: ${weeks}`, 'GUERRA')

    try {
      const data = await callGPT('guerra', JSON.stringify({ strategy, weeks }))

      if (data.logs && Array.isArray(data.logs)) {
        data.logs.forEach((log: string) => {
          terminal.log(log, 'GUERRA')
        })
      }

      if (data.result) {
        terminal.json('RESULTADO_GUERRA', data.result)
        setResults(data.result)
      }

      if (data.explanation) {
        terminal.log(`\n${data.explanation}`, 'EXPLICACION')
      }

      terminal.setStatus('ok')
    } catch (err: any) {
      terminal.error(`Error: ${err.message || 'Error al ejecutar la simulación'}`, 'GUERRA')
      if (err.url) terminal.error(`URL: ${err.url}`, 'ERROR')
      if (err.status) terminal.error(`Status: ${err.status}`, 'ERROR')
      if (err.body) terminal.error(`Body: ${err.body}`, 'ERROR')
      if (err.requestId) terminal.log(`Request ID: ${err.requestId}`, 'DEBUG')
      terminal.setStatus('error')
      setError(err.message || 'Error al ejecutar la simulación')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="lg:w-2/3 lg:pr-6">
      {error && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center space-x-2 text-red-300">
          <span>{error}</span>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-4xl font-bold text-brand-light mb-2">Guerra de Precios</h1>
        <p className="text-brand-light/60">Simula estrategias competitivas durante 52 semanas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        <div className="lg:col-span-3">
          <Card title="Configuración de Estrategia">
            <div className="space-y-4">
              <Select
                label="Estrategia"
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
                options={[
                  { value: 'balanced', label: 'Equilibrada' },
                  { value: 'high_coupons', label: 'Alto Cupones' },
                  { value: 'high_commission', label: 'Alta Comisión' }
                ]}
              />
              <div className="p-4 bg-brand-dark/50 rounded-lg border border-brand-light/10">
                <p className="text-sm text-brand-light/80">
                  {strategy === 'balanced' && 'Estrategia equilibrada con descuentos moderados y comisiones estándar.'}
                  {strategy === 'high_coupons' && 'Estrategia agresiva con altos descuentos para ganar participación de mercado.'}
                  {strategy === 'high_commission' && 'Estrategia de alta comisión, maximizando ingresos por transacción.'}
                </p>
              </div>
              <Button onClick={handleSimulate} disabled={loading} className="w-full">
                {loading ? 'Simulando...' : 'Ejecutar Simulación 52 Semanas'}
              </Button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <TerminalPanel />
        </div>
      </div>

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            <KPICard
              title="Participación Final Uber Eats"
              value={`${(results.summary.final_share_uber * 100).toFixed(1)}%`}
              icon={BarChart3}
            />
            <KPICard
              title="Participación Final PedidosYa"
              value={`${(results.summary.final_share_pedidosya * 100).toFixed(1)}%`}
              icon={BarChart3}
            />
            <KPICard
              title="Beneficio Total Uber Eats"
              value={`RD$ ${results.summary.total_profit_uber.toFixed(2)}`}
              icon={DollarSign}
            />
            <KPICard
              title="Beneficio Total PedidosYa"
              value={`RD$ ${results.summary.total_profit_pedidosya.toFixed(2)}`}
              icon={DollarSign}
            />
          </div>
        )}

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Evolución de Participación de Mercado">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={results.results}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f6f026" />
                <XAxis dataKey="week" stroke="#f0f6f080" />
                <YAxis stroke="#f0f6f080" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#222323',
                    border: '1px solid #f0f6f020',
                    borderRadius: '8px',
                    color: '#f0f6f0'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="share_uber"
                  name="Uber Eats"
                  stroke="#07e5a0"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="share_pedidosya"
                  name="PedidosYa"
                  stroke="#f0f6f0"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Evolución de Precios">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={results.results}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f6f026" />
                <XAxis dataKey="week" stroke="#f0f6f080" />
                <YAxis stroke="#f0f6f080" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#222323',
                    border: '1px solid #f0f6f020',
                    borderRadius: '8px',
                    color: '#f0f6f0'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="avg_price_uber"
                  name="Uber Eats"
                  stroke="#07e5a0"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="avg_price_pedidosya"
                  name="PedidosYa"
                  stroke="#f0f6f0"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Beneficios por Plataforma">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={results.results}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f6f026" />
                <XAxis dataKey="week" stroke="#f0f6f080" />
                <YAxis stroke="#f0f6f080" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#222323',
                    border: '1px solid #f0f6f020',
                    borderRadius: '8px',
                    color: '#f0f6f0'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="profit_uber"
                  name="Uber Eats"
                  stroke="#07e5a0"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="profit_pedidosya"
                  name="PedidosYa"
                  stroke="#f0f6f0"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Pedidos por Plataforma">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={results.results}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f6f026" />
                <XAxis dataKey="week" stroke="#f0f6f080" />
                <YAxis stroke="#f0f6f080" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#222323',
                    border: '1px solid #f0f6f020',
                    borderRadius: '8px',
                    color: '#f0f6f0'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="orders_uber"
                  name="Uber Eats"
                  stroke="#07e5a0"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="orders_pedidosya"
                  name="PedidosYa"
                  stroke="#f0f6f0"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}
      </div>
      <div className="lg:w-1/3 lg:pl-6 mt-8 lg:mt-0">
        <TerminalPanel />
      </div>
    </div>
  )
}

export default PriceWarPage
