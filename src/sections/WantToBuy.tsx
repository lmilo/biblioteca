import { useMemo } from 'react'
import type { Book } from '../types/book'
import { BookCard } from '../components/BookCard'
import { ActionButton } from '../components/ActionButton'
import { EmptyState } from '../components/EmptyState'
import { RetailerLinks } from '../components/RetailerLinks'

interface Props {
  books: Book[]
  onEdit: (book: Book) => void
  onDelete: (book: Book) => void
  onBought: (book: Book) => void
}

export function WantToBuy({ books, onEdit, onDelete, onBought }: Props) {
  // Primero los de completar saga, luego nuevos.
  const sorted = useMemo(
    () => [...books].sort((a, b) => (a.buy_reason === 'saga' ? -1 : 1) - (b.buy_reason === 'saga' ? -1 : 1)),
    [books],
  )

  if (books.length === 0) {
    return <EmptyState text="No tienes libros en tu lista de deseos. Agrega los que quieras comprar." />
  }

  return (
    <div className="space-y-2">
      {sorted.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          extra={<RetailerLinks book={book} />}
          actions={
            <>
              <ActionButton variant="primary" onClick={() => onBought(book)}>
                Ya lo compré
              </ActionButton>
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
