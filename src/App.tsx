import { isSupabaseConfigured } from './lib/supabase'
import { useSession } from './hooks/useSession'
import { Login } from './components/Login'
import { Library } from './Library'

function FullScreenMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full items-center justify-center px-4 text-center text-muted">
      {children}
    </div>
  )
}

export default function App() {
  const { session, loading } = useSession()
  const user = session?.user

  if (!isSupabaseConfigured) {
    return (
      <FullScreenMessage>
        <div className="max-w-sm rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <strong>Supabase no está configurado.</strong> Copia <code>.env.example</code> a{' '}
          <code>.env</code> con tu URL y anon key (ver README).
        </div>
      </FullScreenMessage>
    )
  }

  if (loading) {
    return <FullScreenMessage>Cargando…</FullScreenMessage>
  }

  if (!session || !user) {
    return <Login />
  }

  return <Library userId={user.id} email={user.email ?? ''} />
}
