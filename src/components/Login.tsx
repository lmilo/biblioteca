import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { ActionButton } from './ActionButton'
import { Icon } from './Icon'

const inputClass =
  'w-full rounded-md border border-muted/40 bg-field px-3 py-2 text-sm outline-none focus:border-shelf focus:ring-1 focus:ring-shelf'

type Mode = 'signin' | 'signup'

/** Traduce los errores comunes de Supabase Auth a algo legible. */
function spanishError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.'
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'Ese correo ya tiene una cuenta. Inicia sesión.'
  if (m.includes('password should be at least'))
    return 'La contraseña es muy corta (mínimo 8 caracteres).'
  if (m.includes('unable to validate email') || m.includes('invalid email'))
    return 'El correo no es válido.'
  return message
}

export function Login() {
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault()
    const mail = email.trim()
    if (!mail || password.length < 8) {
      setError('Ingresa tu correo y una contraseña de al menos 8 caracteres.')
      return
    }
    setLoading(true)
    setError(null)
    const { error } =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email: mail, password })
        : await supabase.auth.signUp({ email: mail, password })
    if (error) setError(spanishError(error.message))
    setLoading(false)
    // En éxito, useSession detecta la sesión y App renderiza la biblioteca.
  }

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <Icon name="books" className="mx-auto mb-3 h-10 w-10 text-shelf" />
          <h1 className="font-serif text-2xl font-semibold text-shelf">Mi Biblioteca</h1>
          <p className="mt-1 text-sm text-ink/60">Tu biblioteca física, organizada.</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-xl bg-card p-5 shadow-book">
          <label className="mb-1 block text-sm font-medium text-ink">Correo electrónico</label>
          <input
            type="email"
            required
            autoFocus
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            className={inputClass}
          />

          <label className="mb-1 mt-3 block text-sm font-medium text-ink">Contraseña</label>
          <input
            type="password"
            required
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            className={inputClass}
          />

          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

          <ActionButton
            variant="primary"
            onClick={handleSubmit}
            disabled={loading}
            className="mt-4 w-full py-2.5 text-sm"
          >
            {loading
              ? 'Procesando…'
              : mode === 'signin'
                ? 'Iniciar sesión'
                : 'Crear cuenta'}
          </ActionButton>

          <p className="mt-3 text-center text-sm text-ink/60">
            {mode === 'signin' ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'signin' ? 'signup' : 'signin')
                setError(null)
              }}
              className="font-medium text-shelf underline hover:text-shelf-dark"
            >
              {mode === 'signin' ? 'Crear una' : 'Iniciar sesión'}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
