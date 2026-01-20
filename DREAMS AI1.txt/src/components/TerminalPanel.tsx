import React, { useState, useEffect, useRef, createContext, useContext } from 'react'
import { Terminal, Minimize2, Maximize2 } from 'lucide-react'

interface TerminalLine {
  type: 'log' | 'error' | 'json' | 'status'
  content: string
  label?: string
  timestamp: string
}

interface TerminalContextType {
  lines: TerminalLine[]
  status: 'idle' | 'ok' | 'error'
  log: (content: string, label?: string) => void
  error: (content: string, label?: string) => void
  json: (label: string, obj: any) => void
  clear: () => void
  setStatus: (status: 'idle' | 'ok' | 'error') => void
  setAssistantContext: (context: any) => void
}

const TerminalContext = createContext<TerminalContextType | undefined>(undefined)

export const useTerminal = () => {
  const context = useContext(TerminalContext)
  if (!context) {
    throw new Error('useTerminal must be used within a TerminalProvider')
  }
  return context
}

export const TerminalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lines, setLines] = useState<TerminalLine[]>([])
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle')
  const [assistantContext, setAssistantContext] = useState<any>(null)

  const log = (content: string, label?: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setLines(prev => [...prev, { type: 'log', content, label, timestamp }])
  }

  const error = (content: string, label?: string) => {
    const timestamp = new Date().toLocaleTimeString()
    setLines(prev => [...prev, { type: 'error', content, label, timestamp }])
  }

  const json = (label: string, obj: any) => {
    const jsonStr = JSON.stringify(obj, null, 2)
    const timestamp = new Date().toLocaleTimeString()
    setLines(prev => [...prev, { type: 'json', content: jsonStr, label, timestamp }])
    setAssistantContext(obj)
  }

  const clear = () => {
    setLines([])
    setStatus('idle')
  }

  return (
    <TerminalContext.Provider value={{ lines, status, log, error, json, clear, setStatus, setAssistantContext }}>
      {children}
    </TerminalContext.Provider>
  )
}

const TerminalPanel: React.FC<{ className?: string }> = ({ className }) => {
  const { lines, status, log, error, json, clear, setStatus, setAssistantContext } = useTerminal()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [assistantQuestion, setAssistantQuestion] = useState('')
  const [isMinimized, setIsMinimized] = useState(false)
  const [context, setContext] = useState<any>(null)

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [lines])

  // Sync context
  useEffect(() => {
    const updateContext = (newContext: any) => {
      setContext(newContext)
      setAssistantContext(newContext)
    }
    ;(window as any).__terminalSetContext = updateContext
  }, [])

  const handleAssistantSubmit = async () => {
    if (!assistantQuestion.trim() || !context) {
      error('Necesitas hacer una acción primero para tener contexto', 'ASSISTANT')
      return
    }

    log(`Preguntando al asistente: ${assistantQuestion}`, 'ASSISTANT')

    try {
      const prompt = `Basado en este contexto JSON:\n\n${JSON.stringify(context, null, 2)}\n\nResponde esta pregunta: ${assistantQuestion}\n\nResponde en español de forma clara y educativa para estudiantes de microeconomía.`
      
      const response = await fetch('/.netlify/functions/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: 'uber_eats',
          base_subtotal_dop: 500,
          location: 'centro',
          question: assistantQuestion,
          context: context
        })
      })

      // Manejo de errores real - verificar si es JSON
      const contentType = response.headers.get('content-type')
      let responseText = ''
      
      try {
        responseText = await response.text()
        
        if (!contentType || !contentType.includes('application/json')) {
          error(`Respuesta no es JSON. Status: ${response.status}, URL: ${response.url}, Body: ${responseText.substring(0, 200)}`, 'ASSISTANT')
          setStatus('error')
          return
        }

        const data = JSON.parse(responseText)
        
        if (!response.ok || data.ok === false) {
          error(data.error || 'Error al consultar asistente', 'ASSISTANT')
          setStatus('error')
          return
        }

        if (data.text) {
          log(`Respuesta: ${data.text}`, 'ASSISTANT')
        } else if (data.explanation) {
          log(`Respuesta: ${data.explanation}`, 'ASSISTANT')
        } else {
          log(`Respuesta: ${JSON.stringify(data, null, 2)}`, 'ASSISTANT')
        }
        setStatus('ok')
        setAssistantQuestion('')
      } catch (parseErr: any) {
        error(`Error parseando respuesta. Status: ${response.status}, URL: ${response.url}, Body: ${responseText.substring(0, 500)}`, 'ASSISTANT')
        setStatus('error')
      }
    } catch (err: any) {
      error(`Error: ${err.message}`, 'ASSISTANT')
      if (err.url) error(`URL: ${err.url}`, 'ASSISTANT')
      if (err.status) error(`Status: ${err.status}`, 'ASSISTANT')
      setStatus('error')
    }
  }

  return (
    <div className={`bg-brand-dark border border-brand-light/20 rounded-lg flex flex-col ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-brand-dark/80 border-b border-brand-light/10">
        <div className="flex items-center space-x-2">
          <Terminal size={16} className="text-brand-accent" />
          <span className="text-sm font-semibold text-brand-light">Terminal</span>
          {status === 'ok' && <span className="w-2 h-2 bg-green-500 rounded-full"></span>}
          {status === 'error' && <span className="w-2 h-2 bg-red-500 rounded-full"></span>}
          {status === 'idle' && <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>}
        </div>
        <button
          onClick={() => setIsMinimized(!isMinimized)}
          className="text-brand-light/60 hover:text-brand-light transition-colors"
        >
          {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
        </button>
      </div>

      {!isMinimized && (
        <>
          {/* Content */}
          <div
            ref={scrollRef}
            className="flex-1 p-4 font-mono text-xs text-brand-light/90 overflow-y-auto bg-black/30"
            style={{ minHeight: '300px', maxHeight: '600px' }}
          >
            {lines.length === 0 ? (
              <div className="text-brand-light/40">Terminal listo. Esperando acciones...</div>
            ) : (
              lines.map((line, idx) => (
                <div key={idx} className="mb-1">
                  <span className="text-brand-light/40 mr-2">[{line.timestamp}]</span>
                  {line.label && <span className="text-brand-accent mr-2">[{line.label}]</span>}
                  {line.type === 'json' ? (
                    <pre className="text-brand-light/80 bg-brand-dark/50 p-2 rounded mt-1 overflow-x-auto whitespace-pre-wrap">
                      {line.content}
                    </pre>
                  ) : line.type === 'error' ? (
                    <span className="text-red-400">{line.content}</span>
                  ) : line.type === 'status' ? (
                    <span className="text-green-400">{line.content}</span>
                  ) : (
                    <span>{line.content}</span>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Assistant Input */}
          {context && (
            <div className="border-t border-brand-light/10 p-3 bg-brand-dark/50">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={assistantQuestion}
                  onChange={(e) => setAssistantQuestion(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAssistantSubmit()}
                  placeholder="Pregúntale al asistente sobre los resultados..."
                  className="flex-1 px-3 py-2 bg-brand-dark border border-brand-light/20 rounded text-brand-light text-sm focus:outline-none focus:border-brand-accent"
                />
                <button
                  onClick={handleAssistantSubmit}
                  className="px-4 py-2 bg-brand-accent text-brand-dark rounded font-semibold hover:bg-brand-accent/90 transition-colors text-sm"
                >
                  Enviar
                </button>
              </div>
            </div>
          )}

          {/* Clear Button */}
          <div className="border-t border-brand-light/10 p-2">
            <button
              onClick={clear}
              className="w-full px-3 py-1.5 bg-brand-dark/50 border border-brand-light/20 rounded text-brand-light/80 text-xs hover:bg-brand-light/10 transition-colors"
            >
              Limpiar Terminal
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default TerminalPanel
