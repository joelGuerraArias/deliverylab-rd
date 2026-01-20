import { Link, useLocation } from 'react-router-dom'
import { ShoppingCart, BarChart3, TrendingUp, Scale, Download } from 'lucide-react'

const Navbar = () => {
  const location = useLocation()

  const navItems = [
    { path: '/', label: 'Haz tu pedido', icon: ShoppingCart },
    { path: '/simulador', label: 'Simulador de mercado', icon: BarChart3 },
    { path: '/guerra-precios', label: 'Guerra de precios', icon: TrendingUp },
    { path: '/regulacion', label: 'Regulación', icon: Scale },
    { path: '/descargas', label: 'Descargas', icon: Download },
  ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-brand-dark/90 backdrop-blur-md border-b border-brand-light/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="text-2xl font-bold text-brand-accent">DeliveryLab RD</div>
            <span className="text-xs text-brand-light/60">Microeconomía II</span>
          </div>
          
          <div className="flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center space-x-2 px-4 py-2 rounded-lg transition-all
                    ${isActive
                      ? 'bg-brand-accent text-brand-dark font-semibold'
                      : 'text-brand-light/80 hover:bg-brand-light/10 hover:text-brand-light'
                    }
                  `}
                >
                  <Icon size={18} />
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
        </div>
      </nav>
  )
}

export default Navbar
