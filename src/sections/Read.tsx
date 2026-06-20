import { useMemo } from 'react'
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

export function Read({ books, onEdit, onDelete, onShare }: Props) {
  // Orden por gusto: mejor calificados primero; sin rating al final.
  const sorted = useMemo(
    () => [...books].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1)),
    [books],
  )

  if (books.length === 0) {
    return <EmptyState text="Aún no marcas libros como leídos. Cuando termines uno, márcalo desde «Por leer»." />
  }

  return (
    <div className="space-y-2">
      {sorted.map((book) => (
        <BookCard
          key={book.id}
          book={book}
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
  )
}
