import type { ReactNode } from 'react'
import type { Book } from '../types/book'
import { BookCover } from './BookCover'
import { RatingStars } from './RatingStars'

interface Props {
  book: Book
  /** Número de posición a mostrar (pila "por leer"). */
  position?: number
  /** Handle de arrastre (se renderiza a la izquierda). */
  dragHandle?: ReactNode
  /** Botones de acción (editar, borrar, etc.). */
  actions?: ReactNode
  /** Muestra un pill con el estado (útil en la vista de colección). */
  showStatus?: boolean
  /** Contenido extra bajo los badges (p. ej. enlaces a librerías). */
  extra?: ReactNode
}

export function BookCard({ book, position, dragHandle, actions, showStatus, extra }: Props) {
  return (
    <article className="flex gap-3 rounded-lg bg-card p-3 shadow-book transition-shadow hover:shadow-book-hover">
      {dragHandle}

      {position != null && (
        <div className="flex w-7 shrink-0 items-center justify-center">
          <span className="font-serif text-lg font-semibold text-shelf">{position}</span>
        </div>
      )}

      <BookCover url={book.cover_url} title={book.title} className="h-24 w-16 shrink-0" />

      <div className="min-w-0 flex-1">
        <h3 className="font-serif text-base font-semibold leading-snug text-ink">{book.title}</h3>
        {book.author && <p className="truncate text-sm text-ink/70">{book.author}</p>}
        {book.publisher && <p className="truncate text-xs italic text-muted">{book.publisher}</p>}

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {showStatus && book.status !== 'want_to_buy' && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                book.status === 'read'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-sky-100 text-sky-800'
              }`}
            >
              {book.status === 'read' ? 'Leído' : 'Por leer'}
            </span>
          )}
          {book.saga_name && (
            <span className="rounded-full bg-shelf/10 px-2 py-0.5 text-xs font-medium text-shelf">
              {book.saga_name}
              {book.saga_volume != null && ` · t.${book.saga_volume}`}
            </span>
          )}
          {book.missing_prev && (
            <span
              className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800"
              title="Falta el tomo anterior de esta saga"
            >
              ⚠ falta tomo anterior
            </span>
          )}
          {book.buy_reason && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                book.buy_reason === 'saga'
                  ? 'bg-shelf/10 text-shelf'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {book.buy_reason === 'saga' ? 'Completar saga' : 'Libro nuevo'}
            </span>
          )}
          {book.status === 'read' && book.rating != null && (
            <RatingStars value={book.rating} size="sm" />
          )}
          {book.format !== 'physical' && (
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-800">
              {book.format === 'both' ? 'Físico + Digital' : 'Digital'}
            </span>
          )}
          {book.ebook_url && (
            <a
              href={book.ebook_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-violet-300 px-2 py-0.5 text-xs font-medium text-violet-700 hover:bg-violet-50"
            >
              Abrir ebook ↗
            </a>
          )}
          {book.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-ink/5 px-2 py-0.5 text-xs text-ink/60">
              #{tag}
            </span>
          ))}
        </div>

        {extra && <div className="mt-2">{extra}</div>}
      </div>

      {actions && <div className="flex shrink-0 flex-col items-end gap-1">{actions}</div>}
    </article>
  )
}
