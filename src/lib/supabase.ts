import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Falta de configuración detectable en runtime para mostrar un aviso amable. */
export const isSupabaseConfigured = Boolean(url && anonKey)

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase no está configurado. Copia .env.example a .env y pega tu URL y anon key.',
  )
}

// Cliente único. Si no hay credenciales usamos placeholders para no romper el
// import; las llamadas fallarán y la UI mostrará el aviso de configuración.
export const supabase = createClient(url ?? 'http://localhost:54321', anonKey ?? 'public-anon-key', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    // Captura el token del magic link cuando el usuario vuelve desde el correo.
    detectSessionInUrl: true,
  },
})
