import { ReactNode } from 'react'
import { LucideIcon } from 'lucide-react'

interface KPICardProps {
  title: string
  value: string | number
  icon?: LucideIcon
  subtitle?: string
  trend?: 'up' | 'down' | 'neutral'
}

const KPICard = ({ title, value, icon: Icon, subtitle, trend }: KPICardProps) => {
  return (
    <div className="bg-brand-dark/80 border border-brand-light/20 rounded-xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-brand-light/60">{title}</h4>
        {Icon && <Icon size={20} className="text-brand-accent" />}
      </div>
      <div className="text-3xl font-bold text-brand-light mb-1">{value}</div>
      {subtitle && (
        <p className={`text-sm ${
          trend === 'up' ? 'text-green-400' :
          trend === 'down' ? 'text-red-400' :
          'text-brand-light/60'
        }`}>
          {subtitle}
        </p>
      )}
    </div>
  )
}

export default KPICard
