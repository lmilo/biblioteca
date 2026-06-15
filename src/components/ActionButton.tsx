import type { ButtonHTMLAttributes } from 'react'

type Variant = 'ghost' | 'primary' | 'danger'

const styles: Record<Variant, string> = {
  ghost: 'text-ink/60 hover:bg-ink/5 hover:text-ink',
  primary: 'bg-shelf text-paper hover:bg-shelf-dark',
  danger: 'text-red-600 hover:bg-red-50',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function ActionButton({ variant = 'ghost', className = '', ...rest }: Props) {
  return (
    <button
      type="button"
      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${styles[variant]} ${className}`}
      {...rest}
    />
  )
}
