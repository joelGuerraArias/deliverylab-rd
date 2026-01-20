import { useState } from 'react'
import { callGPT } from '../lib/api'
import { useTerminal } from '../components/TerminalPanel'
import TerminalPanel from '../components/TerminalPanel'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import KPICard from '../components/KPICard'
import { BarChart3, TrendingUp, DollarSign } from 'lucide-react'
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
  avg_eta_uber: number
  avg_eta_pedidosya: number
  profit_uber: number
  profit_pedidosya: number
  welfare_proxy: number
}

interface SimulateResponse {
  results: WeeklyResult[]
  summary: {
    final_share_uber: number
    final_share_pedidosya: number
    avg_welfare: number
    total_orders: number
    total_profit_uber: number
    total_profit_pedidosya: number
  }
}

const SimulatorPage = () => {
  const [params, setParams] = useState({
    weeks: 52,
    base_orders: 1000,
    base_price: 500,
    alpha_eta: 0.5,
    beta_u: 0.3,
    beta_r: 0.4,
    lambda_choice: 1.0,
    switching_cost_s: 0.2,
    epsilon_price: 1.5,
    eta0: 30,
    phi_congestion: 0.1,
    riders_uber: 200,
    riders_pedidosya: 150,
    commission_uber: 0.25,
    commission_pedidosya: 0.20,
    delivery_fee_uber: 50,
    delivery_fee_pedidosya: 45,
    service_fee_uber: 0.10,
    service_fee_pedidosya: 0.08,
  })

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
    terminal.log(`[${timestamp}] SIMULADOR - Iniciando simulación de mercado`, 'SIMULADOR')
    terminal.log(`Semanas: ${params.weeks}, Pedidos base: ${params.base_orders}`, 'SIMULADOR')

    try {
      const data = await callGPT('simulador', JSON.stringify(params))

      // Write logs from response
      if (data.logs && Array.isArray(data.logs)) {
        data.logs.forEach((log: string) => {
          terminal.log(log, 'SIMULADOR')
        })
      }

      // Print JSON result
      if (data.result) {
        terminal.json('RESULTADO_SIMULADOR', data.result)
        setResults(data.result)
      }

      // Show explanation
      if (data.explanation) {
        terminal.log(`\n${data.explanation}`, 'EXPLICACION')
      }

      terminal.setStatus('ok')
    } catch (err: any) {
      terminal.error(`Error: ${err.message || 'Error al ejecutar la simulación'}`, 'SIMULADOR')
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

  const updateParam = (key: string, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }))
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
        <h1 className="text-4xl font-bold text-brand-light mb-2">Simulador de Mercado (2 Lados)</h1>
        <p className="text-brand-light/60">Ajusta los parámetros y simula el comportamiento del mercado</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <Card title="Parámetros de Simulación">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Semanas"
                type="number"
                value={params.weeks}
                onChange={(e) => updateParam('weeks', parseFloat(e.target.value))}
              />
              <Input
                label="Pedidos Base"
                type="number"
                step="0.1"
                value={params.base_orders}
                onChange={(e) => updateParam('base_orders', parseFloat(e.target.value))}
              />
              <Input
                label="Precio Base (DOP)"
                type="number"
                step="0.1"
                value={params.base_price}
                onChange={(e) => updateParam('base_price', parseFloat(e.target.value))}
              />
              <Input
                label="Alpha ETA"
                type="number"
                step="0.01"
                value={params.alpha_eta}
                onChange={(e) => updateParam('alpha_eta', parseFloat(e.target.value))}
              />
              <Input
                label="Beta Usuario"
                type="number"
                step="0.01"
                value={params.beta_u}
                onChange={(e) => updateParam('beta_u', parseFloat(e.target.value))}
              />
              <Input
                label="Beta Restaurante"
                type="number"
                step="0.01"
                value={params.beta_r}
                onChange={(e) => updateParam('beta_r', parseFloat(e.target.value))}
              />
              <Input
                label="Lambda Elección"
                type="number"
                step="0.1"
                value={params.lambda_choice}
                onChange={(e) => updateParam('lambda_choice', parseFloat(e.target.value))}
              />
              <Input
                label="Costo Cambio"
                type="number"
                step="0.01"
                value={params.switching_cost_s}
                onChange={(e) => updateParam('switching_cost_s', parseFloat(e.target.value))}
              />
              <Input
                label="Elasticidad Precio"
                type="number"
                step="0.1"
                value={params.epsilon_price}
                onChange={(e) => updateParam('epsilon_price', parseFloat(e.target.value))}
              />
              <Input
                label="ETA Base (min)"
                type="number"
                step="0.1"
                value={params.eta0}
                onChange={(e) => updateParam('eta0', parseFloat(e.target.value))}
              />
              <Input
                label="Phi Congestión"
                type="number"
                step="0.01"
                value={params.phi_congestion}
                onChange={(e) => updateParam('phi_congestion', parseFloat(e.target.value))}
              />
              <Input
                label="Riders Uber"
                type="number"
                step="0.1"
                value={params.riders_uber}
                onChange={(e) => updateParam('riders_uber', parseFloat(e.target.value))}
              />
              <Input
                label="Riders PedidosYa"
                type="number"
                step="0.1"
                value={params.riders_pedidosya}
                onChange={(e) => updateParam('riders_pedidosya', parseFloat(e.target.value))}
              />
              <Input
                label="Comisión Uber (%)"
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={params.commission_uber}
                onChange={(e) => updateParam('commission_uber', parseFloat(e.target.value))}
              />
              <Input
                label="Comisión PedidosYa (%)"
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={params.commission_pedidosya}
                onChange={(e) => updateParam('commission_pedidosya', parseFloat(e.target.value))}
              />
            </div>
            <Button onClick={handleSimulate} disabled={loading} className="w-full mt-6">
              {loading ? 'Simulando...' : 'Ejecutar Simulación'}
            </Button>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <TerminalPanel />
        </div>
      </div>

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          <div className="lg:col-span-3">
            <div className="space-y-4">
              <KPICard
                title="Participación Uber Eats"
                value={`${(results.summary.final_share_uber * 100).toFixed(1)}%`}
                icon={BarChart3}
              />
              <KPICard
                title="Participación PedidosYa"
                value={`${(results.summary.final_share_pedidosya * 100).toFixed(1)}%`}
                icon={BarChart3}
              />
              <KPICard
                title="Bienestar Promedio"
                value={results.summary.avg_welfare.toFixed(2)}
                icon={TrendingUp}
              />
              <KPICard
                title="Total Pedidos"
                value={results.summary.total_orders.toFixed(0)}
                icon={DollarSign}
              />
            </div>
          </div>
        </div>
      )}

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Participación de Mercado">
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

          <Card title="Precio Promedio">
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

          <Card title="ETA Promedio">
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
                  dataKey="avg_eta_uber"
                  name="Uber Eats"
                  stroke="#07e5a0"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="avg_eta_pedidosya"
                  name="PedidosYa"
                  stroke="#f0f6f0"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Bienestar del Consumidor">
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
                  dataKey="welfare_proxy"
                  name="Bienestar Proxy"
                  stroke="#07e5a0"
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

export default SimulatorPage
