import { useEffect, useRef, useState } from 'react'
import { searchBooks, type OpenLibraryResult } from '../lib/openLibrary'
import { BookCover } from './BookCover'

interface Props {
  onSelect: (result: OpenLibraryResult) => void
}

/** Buscador contra Open Library. Al elegir un resultado, autocompleta el formulario. */
export function BookSearch({ onSelect }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<OpenLibraryResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    const q = query.trim()
    if (q.length < 3) {
      setResults([])
      setLoading(false)
      return
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      setLoading(true)
      setError(null)
      try {
        setResults(await searchBooks(q, controller.signal))
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setError('No se pudo buscar en Open Library. Revisa tu conexión.')
        }
      } finally {
        if (abortRef.current === controller) setLoading(false)
      }
    }, 350)

    return () => clearTimeout(timer)
  }, [query])

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-ink">
        Buscar en Open Library
      </label>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Título, autor, ISBN…"
        className="w-full rounded-md border border-muted/40 bg-white px-3 py-2 text-sm outline-none focus:border-shelf focus:ring-1 focus:ring-shelf"
      />

      {loading && <p className="mt-2 text-sm text-muted">Buscando…</p>}
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      {results.length > 0 && (
        <ul className="mt-2 max-h-64 space-y-1 overflow-y-auto rounded-md border border-muted/30 p-1">
          {results.map((r) => (
            <li key={r.key}>
              <button
                type="button"
                onClick={() => onSelect(r)}
                className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-shelf/5"
              >
                <BookCover url={r.coverUrl} title={r.title} className="h-14 w-10 shrink-0" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-ink">{r.title}</span>
                  <span className="block truncate text-xs text-muted">
                    {[r.author, r.year].filter(Boolean).join(' · ') || 'Sin datos de autor'}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
