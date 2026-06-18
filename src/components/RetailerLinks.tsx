import type { Book } from '../types/book'
import { RETAILERS } from '../lib/retailers'

interface Props {
  book: Pick<Book, 'title' | 'author' | 'isbn'>
}

/** Fila de enlaces "Comprar en…" que abren cada librería con el libro buscado. */
export function RetailerLinks({ book }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-muted">Comprar en:</span>
      {RETAILERS.map((r) => (
        <a
          key={r.id}
          href={r.buildUrl(book)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-shelf/30 px-2 py-0.5 text-xs font-medium text-shelf transition-colors hover:bg-shelf/10"
        >
          {r.name} ↗
        </a>
      ))}
    </div>
  )
}
