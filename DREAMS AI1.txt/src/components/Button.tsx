import { ReactNode, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'outline'
  className?: string
}

const Button = ({ children, variant = 'primary', className = '', ...props }: ButtonProps) => {
  const baseClasses = 'px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center'
  
  const variantClasses = {
    primary: 'bg-brand-accent text-brand-dark hover:bg-brand-accent/90',
    secondary: 'bg-brand-light/10 text-brand-light border border-brand-light/30 hover:bg-brand-light/20',
    outline: 'border border-brand-light/30 text-brand-light hover:bg-brand-light/10'
  }

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button
