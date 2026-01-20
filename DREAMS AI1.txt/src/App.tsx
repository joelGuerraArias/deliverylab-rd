import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { TerminalProvider } from './components/TerminalPanel'
import Navbar from './components/Navbar'
import OrderPage from './pages/OrderPage'
import SimulatorPage from './pages/SimulatorPage'
import PriceWarPage from './pages/PriceWarPage'
import RegulationPage from './pages/RegulationPage'
import DownloadsPage from './pages/DownloadsPage'

function App() {
  return (
    <Router>
      <TerminalProvider>
        <div className="min-h-screen bg-brand-dark">
          <Navbar />
          <main className="pt-20" id="main-content">
            <Routes>
              <Route path="/" element={<OrderPage />} />
              <Route path="/simulador" element={<SimulatorPage />} />
              <Route path="/guerra-precios" element={<PriceWarPage />} />
              <Route path="/regulacion" element={<RegulationPage />} />
              <Route path="/descargas" element={<DownloadsPage />} />
            </Routes>
          </main>
        </div>
      </TerminalProvider>
    </Router>
  )
}

export default App
