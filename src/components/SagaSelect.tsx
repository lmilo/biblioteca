import { useState } from 'react'

interface Props {
  value: string | null
  options: string[]
  onChange: (value: string | null) => void
}

const NEW = '__new__'

const inputClass =
  'w-full rounded-md border border-muted/40 bg-field px-3 py-2 text-sm outline-none focus:border-shelf focus:ring-1 focus:ring-shelf'

/**
 * Elige una saga existente para evitar typos que rompan el agrupamiento
 * (p. ej. "Harry Potter" vs "Harry Poter"). Permite crear una nueva.
 */
export function SagaSelect({ value, options, onChange }: Props) {
  // Modo "nueva" si hay un valor que aún no está entre las sagas conocidas.
  const [isNew, setIsNew] = useState(() => value != null && !options.includes(value))

  const selectValue = isNew ? NEW : (value ?? '')

  const handleSelect = (v: string) => {
    if (v === '') {
      setIsNew(false)
      onChange(null)
    } else if (v === NEW) {
      setIsNew(true)
      onChange(null)
    } else {
      setIsNew(false)
      onChange(v)
    }
  }

  return (
    <div className="space-y-2">
      <select className={inputClass} value={selectValue} onChange={(e) => handleSelect(e.target.value)}>
        <option value="">Sin saga</option>
        {options.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
        <option value={NEW}>+ Nueva saga…</option>
      </select>

      {isNew && (
        <input
          className={inputClass}
          placeholder="Nombre de la nueva saga (ej. Harry Potter)"
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value === '' ? null : e.target.value)}
          autoFocus
        />
      )}
    </div>
  )
}
