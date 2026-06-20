import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useSession } from '../hooks/useSession'
import { useBookMutations } from '../hooks/useBookMutations'
import type { BookInput } from '../types/book'
import { BookCover } from '../components/BookCover'
import { RetailerLinks } from '../components/RetailerLinks'
import { ActionButton } from '../components/ActionButton'
import { Login } from '../components/Login'

interface SharedData {
  title: string
  author: string | null
  publisher: string | null
  cover_url: string | null
  isbn: string | null
  synopsis: string | null
  note: string | null
}

async function fetchShared(token: string): Promise<SharedData | null> {
  const { data, error } = await supabase.rpc('get_shared_book', { p_token: token })
  if (error) throw error
  const row = (data as SharedData[])?.[0]
  return row ?? null
}

export function SharedBook() {
  const { token = '' } = useParams()
  const { session, loading: sessionLoading } = useSession()
  const { create } = useBookMutations()
  const [saved, setSaved] = useState(false)
  const [showLogin, setShowLogin] = useState(false)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['share', token],
    queryFn: () => fetchShared(token),
    enabled: Boolean(token),
  })

  const save = () => {
    if (!data) return
    const input: BookInput = {
      title: data.title,
      author: data.author,
      publisher: data.publisher,
      status: 'want_to_buy',
      position: null,
      rating: null,
      saga_name: null,
      saga_volume: null,
      missing_prev: false,
      buy_reason: 'new',
      cover_url: data.cover_url,
      isbn: data.isbn,
      notes: null,
      format: 'physical',
      ebook_url: null,
      finished_at: null,
      is_public: false,
      tags: [],
    }
    create.mutate(input, { onSuccess: () => setSaved(true) })
  }

  if (isLoading || sessionLoading) {
    return <Centered>Cargando recomendación…</Centered>
  }

  if (isError || !data) {
    return (
      <Centered>
        <p className="font-serif text-lg text-ink">Recomendación no encontrada</p>
        <p className="mt-1 text-sm text-muted">El enlace no existe o fue eliminado.</p>
        <a href="/" className="mt-4 inline-block text-sm text-shelf underline">
          Ir a Mi Biblioteca
        </a>
      </Centered>
    )
  }

  return (
    <div className="mx-auto min-h-full max-w-lg px-4 py-8">
      <a href="/" className="font-serif text-xl font-semibold text-shelf">
        Mi Biblioteca
      </a>

      <p className="mt-6 text-sm text-muted">Te recomiendan este libro 📖</p>

      <article className="mt-3 rounded-2xl bg-card p-5 shadow-book">
        <div className="flex gap-4">
          <BookCover url={data.cover_url} title={data.title} className="h-36 w-24 shrink-0" />
          <div className="min-w-0">
            <h1 className="font-serif text-xl font-semibold leading-tight text-ink">
              {data.title}
            </h1>
            {data.author && <p className="mt-1 text-sm text-ink/70">{data.author}</p>}
            {data.publisher && <p className="text-xs italic text-muted">{data.publisher}</p>}
          </div>
        </div>

        {data.note && (
          <blockquote className="mt-4 border-l-2 border-shelf/40 pl-3 text-sm italic text-ink/80">
            “{data.note}”
          </blockquote>
        )}

        {data.synopsis && (
          <p className="mt-4 max-h-56 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-ink/80">
            {data.synopsis}
          </p>
        )}

        <div className="mt-4">
          <RetailerLinks book={{ title: data.title, author: data.author, isbn: data.isbn }} />
        </div>
      </article>

      <div className="mt-5">
        {saved ? (
          <div className="rounded-xl bg-emerald-50 p-4 text-center">
            <p className="font-medium text-emerald-800">¡Guardado en tu lista de deseos! 🎉</p>
            <a href="/" className="mt-2 inline-block text-sm text-shelf underline">
              Ir a Mi Biblioteca
            </a>
          </div>
        ) : session ? (
          <ActionButton
            variant="primary"
            onClick={save}
            disabled={create.isPending}
            className="w-full py-3 text-sm"
          >
            {create.isPending ? 'Guardando…' : '＋ Guardar en mi lista de deseos'}
          </ActionButton>
        ) : showLogin ? (
          <div>
            <p className="mb-2 text-center text-sm text-ink/70">
              Inicia sesión o crea tu cuenta para guardarlo:
            </p>
            <Login />
          </div>
        ) : (
          <ActionButton
            variant="primary"
            onClick={() => setShowLogin(true)}
            className="w-full py-3 text-sm"
          >
            Guardar en mi biblioteca
          </ActionButton>
        )}
      </div>
    </div>
  )
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 text-center">
      {children}
    </div>
  )
}
