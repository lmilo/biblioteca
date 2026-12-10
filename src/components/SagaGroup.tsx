import type { ReactNode } from 'react'
import type { Book } from '../types/book'
import { BookCard } from './BookCard'
import { Icon } from './Icon'

interface Props {
  name: string
  books: Book[]
  dragHandle: ReactNode
  renderActions: (book: Book) => ReactNode
}

/** Bloque de saga: se mueve como una unidad; sus tomos van en orden de volumen. */
export function SagaGroup({ name, books, dragHandle, renderActions }: Props) {
  return (
    <section className="rounded-xl border-2 border-dashed border-shelf/30 bg-shelf/5 p-2">
      <header className="flex items-center gap-2 px-1 pb-2">
        {dragHandle}
        <h3 className="font-serif text-sm font-semibold text-shelf"><Icon name="book" className="mr-1 h-4 w-4 align-[-2px]" />{name}</h3>
        <span className="text-xs text-muted">
          saga · {books.length} {books.length === 1 ? 'tomo' : 'tomos'} · se lee en orden
        </span>
      </header>
      <div className="space-y-2">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            position={book.position ?? undefined}
            actions={renderActions(book)}
          />
        ))}
      </div>
    </section>
  )
}
