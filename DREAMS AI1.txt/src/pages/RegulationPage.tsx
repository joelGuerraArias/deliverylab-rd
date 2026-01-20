import { useState } from 'react'
import { callGPT } from '../lib/api'
import { useTerminal } from '../components/TerminalPanel'
import TerminalPanel from '../components/TerminalPanel'
import Card from '../components/Card'
import Button from '../components/Button'
import KPICard from '../components/KPICard'
import { Scale, TrendingUp, TrendingDown, Minus } from 'lucide-react'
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
  avg_price_uber: number
  avg_price_pedidosya: number
  welfare_proxy: number
}

interface PolicyResponse {
  baseline: {
    results: WeeklyResult[]
    summary: {
      final_share_uber: number
      final_share_pedidosya: number
      avg_welfare: number
    }
  }
  scenario: {
    results: WeeklyResult[]
    summary: {
      final_share_uber: number
      final_share_pedidosya: number
      avg_welfare: number
    }
  }
  delta: {
    share_uber_delta: number
    share_pedidosya_delta: number
    welfare_delta: number
    avg_price_delta: number
  }
}

const RegulationPage = () => {
  const [loading, setLoading] = useState(false)
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null)
  const [results, setResults] = useState<PolicyResponse | null>(null)
  const [error, setError] = useState('')
  const terminal = useTerminal()

  const baselineParams = {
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
  }

  const scenarios = [
    {
      id: 'cap_commission_20',
      name: 'Límite de Comisión 20%',
      description: 'Caps commission at 20% for both platforms'
    },
    {
      id: 'fee_transparency',
      name: 'Transparencia de Tarifas',
      description: 'Increases consumer choice sensitivity (+20%)'
    },
    {
      id: 'data_portability',
      name: 'Portabilidad de Datos',
      description: 'Reduces switching costs by 40%'
    },
    {
      id: 'no_exclusivity',
      name: 'Sin Exclusividad',
      description: 'Allows restaurants to be on both platforms'
    },
    {
      id: 'peripheral_subsidy',
      name: 'Subsidio Periférico',
      description: 'Reduces delivery fees in peripheral areas'
    }
  ]

  const handleScenario = async (scenarioId: string) => {
    setLoading(true)
    setSelectedScenario(scenarioId)
    setError('')
    setResults(null)

    terminal.clear()
    const timestamp = new Date().toLocaleTimeString()
    terminal.log(`[${timestamp}] REGULACION - Analizando escenario de política`, 'REGULACION')
    terminal.log(`Escenario: ${scenarioId}`, 'REGULACION')

    try {
      const data = await callGPT('regulacion', JSON.stringify({
        scenario: scenarioId,
        baseline_params: baselineParams,
        weeks: 52
      }))

      if (data.logs && Array.isArray(data.logs)) {
        data.logs.forEach((log: string) => {
          terminal.log(log, 'REGULACION')
        })
      }

      if (data.result) {
        terminal.json('RESULTADO_REGULACION', data.result)
        setResults(data.result)
      }

      if (data.explanation) {
        terminal.log(`\n${data.explanation}`, 'EXPLICACION')
      }

      terminal.setStatus('ok')
    } catch (err: any) {
      terminal.error(`Error: ${err.message || 'Error al ejecutar el escenario de política'}`, 'REGULACION')
      if (err.url) terminal.error(`URL: ${err.url}`, 'ERROR')
      if (err.status) terminal.error(`Status: ${err.status}`, 'ERROR')
      if (err.body) terminal.error(`Body: ${err.body}`, 'ERROR')
      if (err.requestId) terminal.log(`Request ID: ${err.requestId}`, 'DEBUG')
      terminal.setStatus('error')
      setError(err.message || 'Error al ejecutar el escenario de política')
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
        <h1 className="text-4xl font-bold text-brand-light mb-2">Regulación</h1>
        <p className="text-brand-light/60">Simula escenarios de política regulatoria</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        <div className="lg:col-span-3">
          <Card title="Escenarios de Política">
            <div className="space-y-3">
              {scenarios.map((scenario) => (
                <button
                  key={scenario.id}
                  onClick={() => handleScenario(scenario.id)}
                  disabled={loading}
                  className={`
                    w-full text-left p-4 rounded-lg border transition-all
                    ${selectedScenario === scenario.id
                      ? 'bg-brand-accent/20 border-brand-accent text-brand-light'
                      : 'bg-brand-dark/50 border-brand-light/20 text-brand-light/80 hover:bg-brand-light/10'
                    }
                    ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  <div className="font-semibold mb-1">{scenario.name}</div>
                  <div className="text-sm text-brand-light/60">{scenario.description}</div>
                </button>
              ))}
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
              title="Delta Participación Uber Eats"
              value={`${(results.delta.share_uber_delta * 100).toFixed(2)}%`}
              icon={results.delta.share_uber_delta > 0 ? TrendingUp : results.delta.share_uber_delta < 0 ? TrendingDown : Minus}
              trend={results.delta.share_uber_delta > 0 ? 'up' : results.delta.share_uber_delta < 0 ? 'down' : 'neutral'}
            />
            <KPICard
              title="Delta Participación PedidosYa"
              value={`${(results.delta.share_pedidosya_delta * 100).toFixed(2)}%`}
              icon={results.delta.share_pedidosya_delta > 0 ? TrendingUp : results.delta.share_pedidosya_delta < 0 ? TrendingDown : Minus}
              trend={results.delta.share_pedidosya_delta > 0 ? 'up' : results.delta.share_pedidosya_delta < 0 ? 'down' : 'neutral'}
            />
            <KPICard
              title="Delta Bienestar"
              value={results.delta.welfare_delta.toFixed(3)}
              icon={results.delta.welfare_delta > 0 ? TrendingUp : results.delta.welfare_delta < 0 ? TrendingDown : Minus}
              trend={results.delta.welfare_delta > 0 ? 'up' : results.delta.welfare_delta < 0 ? 'down' : 'neutral'}
            />
            <KPICard
              title="Delta Precio Promedio"
              value={`RD$ ${results.delta.avg_price_delta.toFixed(2)}`}
              icon={results.delta.avg_price_delta < 0 ? TrendingDown : results.delta.avg_price_delta > 0 ? TrendingUp : Minus}
              trend={results.delta.avg_price_delta < 0 ? 'up' : results.delta.avg_price_delta > 0 ? 'down' : 'neutral'}
            />
          </div>
        )}

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Participación de Mercado - Comparación">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart>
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
                  data={results.baseline.results}
                  dataKey="share_uber"
                  name="Baseline Uber Eats"
                  stroke="#07e5a0"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
                <Line
                  type="monotone"
                  data={results.scenario.results}
                  dataKey="share_uber"
                  name="Escenario Uber Eats"
                  stroke="#07e5a0"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  data={results.baseline.results}
                  dataKey="share_pedidosya"
                  name="Baseline PedidosYa"
                  stroke="#f0f6f0"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
                <Line
                  type="monotone"
                  data={results.scenario.results}
                  dataKey="share_pedidosya"
                  name="Escenario PedidosYa"
                  stroke="#f0f6f0"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          <Card title="Bienestar del Consumidor - Comparación">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart>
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
                  data={results.baseline.results}
                  dataKey="welfare_proxy"
                  name="Baseline"
                  stroke="#f0f6f0"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
                <Line
                  type="monotone"
                  data={results.scenario.results}
                  dataKey="welfare_proxy"
                  name="Escenario"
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

export default RegulationPage
