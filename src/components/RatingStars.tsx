import { useState } from 'react'

interface Props {
  value: number | null
  onChange?: (value: number) => void
  size?: 'sm' | 'md'
}

/** Estrellas 1–5. Si recibe onChange es interactivo; si no, solo lectura. */
export function RatingStars({ value, onChange, size = 'md' }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const interactive = Boolean(onChange)
  const shown = hover ?? value ?? 0
  const px = size === 'sm' ? 'text-base' : 'text-xl'

  return (
    <div className={`inline-flex ${px}`} role={interactive ? 'radiogroup' : undefined}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          aria-label={`${star} de 5`}
          onMouseEnter={() => interactive && setHover(star)}
          onMouseLeave={() => interactive && setHover(null)}
          onClick={() => onChange?.(star)}
          className={`${interactive ? 'cursor-pointer' : 'cursor-default'} px-0.5 leading-none transition-transform ${
            interactive ? 'hover:scale-110' : ''
          } ${star <= shown ? 'text-accent' : 'text-muted/40'}`}
        >
          ★
        </button>
      ))}
    </div>
  )
}
