import { useState } from 'react'
import { callGPT } from '../lib/api'
import { useTerminal } from '../components/TerminalPanel'
import TerminalPanel from '../components/TerminalPanel'
import Card from '../components/Card'
import Button from '../components/Button'
import { Download, FileText } from 'lucide-react'

const DownloadsPage = () => {
  const [downloading, setDownloading] = useState<string | null>(null)
  const terminal = useTerminal()

  const handleDownload = async (type: 'orders' | 'results') => {
    setDownloading(type)
    terminal.clear()
    const timestamp = new Date().toLocaleTimeString()
    terminal.log(`[${timestamp}] DESCARGAS - Generando ${type}.csv...`, 'DESCARGAS')
    
    try {
      const data = await callGPT('descargas', JSON.stringify({ type }))

      if (data.logs && Array.isArray(data.logs)) {
        data.logs.forEach((log: string) => {
          terminal.log(log, 'DESCARGAS')
        })
      }

      if (data.result && data.result.data) {
        // Convertir datos a CSV
        const headers = Object.keys(data.result.data[0] || {})
        const csvContent = [
          headers.join(','),
          ...data.result.data.map((row: any) => 
            headers.map(header => JSON.stringify(row[header] || '')).join(',')
          )
        ].join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', `${type}.csv`)
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.URL.revokeObjectURL(url)

        terminal.json('DATOS_GENERADOS', data.result)
        terminal.log(`\n${data.explanation || 'Archivo generado exitosamente'}`, 'EXPLICACION')
        terminal.setStatus('ok')
      }
    } catch (error: any) {
      terminal.error(`Error: ${error.message || 'Error al generar el archivo'}`, 'DESCARGAS')
      if (error.url) terminal.error(`URL: ${error.url}`, 'ERROR')
      if (error.status) terminal.error(`Status: ${error.status}`, 'ERROR')
      if (error.body) terminal.error(`Body: ${error.body}`, 'ERROR')
      if (error.requestId) terminal.log(`Request ID: ${error.requestId}`, 'DEBUG')
      terminal.setStatus('error')
      alert(error.message || 'Error al generar el archivo')
    } finally {
      setDownloading(null)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="lg:w-2/3 lg:pr-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-brand-light mb-2">Descargas</h1>
        <p className="text-brand-light/60">Genera y descarga datos en formato CSV</p>
      </div>

      <Card title="Datos CSV">
        <div className="space-y-4">
          <div className="p-4 bg-brand-dark/50 rounded-lg border border-brand-light/10">
            <div className="flex items-center space-x-3 mb-2">
              <FileText className="text-brand-accent" size={24} />
              <div>
                <h3 className="font-semibold text-brand-light">Pedidos</h3>
                <p className="text-sm text-brand-light/60">Historial completo de pedidos creados</p>
              </div>
            </div>
            <Button
              onClick={() => handleDownload('orders')}
              disabled={downloading === 'orders'}
              variant="secondary"
              className="w-full"
            >
              {downloading === 'orders' ? (
                'Generando...'
              ) : (
                <>
                  <Download size={18} className="mr-2 inline" />
                  Generar y descargar orders.csv
                </>
              )}
            </Button>
          </div>

          <div className="p-4 bg-brand-dark/50 rounded-lg border border-brand-light/10">
            <div className="flex items-center space-x-3 mb-2">
              <FileText className="text-brand-accent" size={24} />
              <div>
                <h3 className="font-semibold text-brand-light">Resultados de Simulación</h3>
                <p className="text-sm text-brand-light/60">Datos completos de las simulaciones ejecutadas</p>
              </div>
            </div>
            <Button
              onClick={() => handleDownload('results')}
              disabled={downloading === 'results'}
              variant="secondary"
              className="w-full"
            >
              {downloading === 'results' ? (
                'Generando...'
              ) : (
                <>
                  <Download size={18} className="mr-2 inline" />
                  Generar y descargar results.csv
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
      </div>
      <div className="lg:w-1/3 lg:pl-6 mt-8 lg:mt-0">
        <TerminalPanel />
      </div>
    </div>
  )
}

export default DownloadsPage
