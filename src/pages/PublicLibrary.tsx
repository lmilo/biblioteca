import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Book } from '../types/book'
import { BookCard } from '../components/BookCard'

interface PublicProfile {
  id: string
  username: string
  display_name: string | null
  bio: string | null
}

async function fetchPublicLibrary(username: string) {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, bio')
    .eq('username', username)
    .maybeSingle()
  if (error) throw error
  if (!profile) return null

  const { data: books, error: booksError } = await supabase
    .from('books')
    .select('*')
    .eq('user_id', (profile as PublicProfile).id)
    .eq('is_public', true)
    .order('rating', { ascending: false, nullsFirst: false })
  if (booksError) throw booksError

  return { profile: profile as PublicProfile, books: (books ?? []) as Book[] }
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 text-center">
      {children}
    </div>
  )
}

export function PublicLibrary() {
  const { username = '' } = useParams()
  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-library', username],
    queryFn: () => fetchPublicLibrary(username),
    enabled: Boolean(username),
  })

  if (isLoading) return <Centered>Cargando biblioteca…</Centered>

  if (isError || !data) {
    return (
      <Centered>
        <p className="font-serif text-lg text-ink">Biblioteca no encontrada</p>
        <p className="mt-1 text-sm text-muted">No existe el usuario @{username}.</p>
        <a href="/" className="mt-4 inline-block text-sm text-shelf underline">
          Ir a Mi Biblioteca
        </a>
      </Centered>
    )
  }

  const { profile, books } = data
  const read = books.filter((b) => b.status === 'read')
  const toRead = books.filter((b) => b.status === 'to_read')
  const name = profile.display_name || `@${profile.username}`

  return (
    <div className="mx-auto min-h-full max-w-2xl px-4 py-8">
      <a href="/" className="font-serif text-sm font-semibold text-shelf">
        Mi Biblioteca
      </a>

      <header className="mt-6">
        <h1 className="font-serif text-2xl font-semibold text-ink">{name}</h1>
        <p className="text-sm text-muted">@{profile.username}</p>
        {profile.bio && <p className="mt-2 text-sm text-ink/80">{profile.bio}</p>}
        <p className="mt-2 text-sm text-muted">{books.length} libros públicos</p>
      </header>

      {books.length === 0 ? (
        <p className="mt-8 rounded-xl border-2 border-dashed border-muted/30 px-6 py-12 text-center font-serif text-muted">
          Esta biblioteca aún no tiene libros públicos.
        </p>
      ) : (
        <div className="mt-6 space-y-6">
          {read.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-lg font-semibold text-shelf">Leídos</h2>
              <div className="space-y-2">
                {read.map((b) => (
                  <BookCard key={b.id} book={b} />
                ))}
              </div>
            </section>
          )}
          {toRead.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-lg font-semibold text-shelf">Por leer</h2>
              <div className="space-y-2">
                {toRead.map((b) => (
                  <BookCard key={b.id} book={b} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
