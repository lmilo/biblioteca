import { useMemo, useState } from 'react'
import type { Book } from '../types/book'
import { BookCard } from '../components/BookCard'
import { ActionButton } from '../components/ActionButton'
import { EmptyState } from '../components/EmptyState'

interface Props {
  books: Book[]
  onEdit: (book: Book) => void
  onDelete: (book: Book) => void
  onShare: (book: Book) => void
}

type Filter = 'all' | 'read' | 'to_read'
type FormatFilter = 'all' | 'physical' | 'digital'

/** Inventario completo: lo que se posee físicamente (leídos + por leer). */
export function Collection({ books, onEdit, onDelete, onShare }: Props) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all')
  const [tag, setTag] = useState<string | null>(null)

  const allTags = useMemo(
    () => [...new Set(books.flatMap((b) => b.tags))].sort((a, b) => a.localeCompare(b, 'es')),
    [books],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return books
      .filter((b) => (filter === 'all' ? true : b.status === filter))
      .filter((b) =>
        formatFilter === 'all'
          ? true
          : formatFilter === 'physical'
            ? b.format !== 'digital'
            : b.format !== 'physical',
      )
      .filter((b) => (tag === null ? true : b.tags.includes(tag)))
      .filter((b) =>
        q === ''
          ? true
          : [b.title, b.author, b.publisher, b.saga_name]
              .filter(Boolean)
              .some((field) => (field as string).toLowerCase().includes(q)),
      )
      .sort((a, b) => a.title.localeCompare(b.title, 'es'))
  }, [books, query, filter, formatFilter, tag])

  const readCount = books.filter((b) => b.status === 'read').length

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por título, autor, editorial o saga…"
          className="flex-1 rounded-md border border-muted/40 bg-field px-3 py-2 text-sm outline-none focus:border-shelf focus:ring-1 focus:ring-shelf"
        />
        <div className="flex gap-1">
          {(['all', 'to_read', 'read'] as Filter[]).map((f) => (
            <ActionButton
              key={f}
              variant={filter === f ? 'primary' : 'ghost'}
              onClick={() => setFilter(f)}
              className="px-3 py-2"
            >
              {f === 'all' ? 'Todos' : f === 'read' ? 'Leídos' : 'Por leer'}
            </ActionButton>
          ))}
        </div>
      </div>

      <div className="mb-3 flex gap-1">
        {(['all', 'physical', 'digital'] as FormatFilter[]).map((f) => (
          <ActionButton
            key={f}
            variant={formatFilter === f ? 'primary' : 'ghost'}
            onClick={() => setFormatFilter(f)}
            className="px-3 py-1.5"
          >
            {f === 'all' ? 'Todo formato' : f === 'physical' ? 'Físicos' : 'Digitales'}
          </ActionButton>
        ))}
      </div>

      {allTags.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {allTags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(tag === t ? null : t)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                tag === t ? 'bg-shelf text-paper' : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
              }`}
            >
              #{t}
            </button>
          ))}
        </div>
      )}

      <p className="mb-3 text-sm text-muted">
        {books.length} libros en tu biblioteca · {readCount} leídos · {books.length - readCount} por
        leer
      </p>

      {filtered.length === 0 ? (
        <EmptyState text="Ningún libro coincide con tu búsqueda." />
      ) : (
        <div className="space-y-2">
          {filtered.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              showStatus
              actions={
                <>
                  <ActionButton onClick={() => onShare(book)}>Compartir</ActionButton>
                  <ActionButton onClick={() => onEdit(book)}>Editar</ActionButton>
                  <ActionButton variant="danger" onClick={() => onDelete(book)}>
                    Borrar
                  </ActionButton>
                </>
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
