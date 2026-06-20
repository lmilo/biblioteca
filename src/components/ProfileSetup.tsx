import { useState } from 'react'
import { ActionButton } from './ActionButton'

interface Props {
  saving: boolean
  error?: string | null
  onSubmit: (username: string) => void
}

const inputClass =
  'w-full rounded-md border border-muted/40 bg-field px-3 py-2 text-sm outline-none focus:border-shelf focus:ring-1 focus:ring-shelf'

// Letras, números y guion bajo; 3–20 chars. Base para los perfiles públicos (Fase 2.1).
const USERNAME_RE = /^[a-z0-9_]{3,20}$/

/** Pide un nombre de usuario la primera vez (sin él no se puede usar la app). */
export function ProfileSetup({ saving, error, onSubmit }: Props) {
  const [username, setUsername] = useState('')
  const normalized = username.trim().toLowerCase()
  const valid = USERNAME_RE.test(normalized)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-paper p-5 shadow-xl">
        <h2 className="font-serif text-lg font-semibold text-ink">Elige tu usuario</h2>
        <p className="mt-1 text-sm text-ink/70">
          Será tu identidad pública en la biblioteca (lo usaremos para compartir tu perfil).
        </p>
        <div className="mt-4">
          <div className="flex items-center rounded-md border border-muted/40 bg-field px-3">
            <span className="text-sm text-muted">@</span>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="tu_usuario"
              className={`${inputClass} border-0 px-1 focus:ring-0`}
            />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            3–20 caracteres: minúsculas, números y guion bajo.
          </p>
          {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
        </div>
        <ActionButton
          variant="primary"
          onClick={() => valid && onSubmit(normalized)}
          disabled={!valid || saving}
          className="mt-4 w-full py-2.5 text-sm"
        >
          {saving ? 'Guardando…' : 'Continuar'}
        </ActionButton>
      </div>
    </div>
  )
}
