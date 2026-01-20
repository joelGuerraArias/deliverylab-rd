import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  title?: string
}

const Card = ({ children, className = '', title }: CardProps) => {
  return (
    <div className={`bg-brand-dark/80 border border-brand-light/20 rounded-xl p-6 shadow-lg ${className}`}>
      {title && (
        <h3 className="text-xl font-semibold text-brand-light mb-4">{title}</h3>
      )}
      {children}
    </div>
  )
}

export default Card
