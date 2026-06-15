import type { Book } from '../types/book'

// Una "fila" de la pila "por leer" es o un libro suelto o un bloque de saga.
// Las sagas se mueven como unidad y sus tomos van en orden de volumen.
export type Row =
  | { kind: 'book'; id: string; book: Book }
  | { kind: 'saga'; id: string; name: string; books: Book[] }

const sagaRowId = (name: string) => `saga:${name}`

function minPosition(books: Book[]): number {
  return Math.min(...books.map((b) => b.position ?? Number.MAX_SAFE_INTEGER))
}

/** Agrupa los libros "por leer" en filas, respetando el orden físico (position). */
export function buildToReadRows(toRead: Book[]): Row[] {
  const sagas = new Map<string, Book[]>()
  const rows: Row[] = []

  for (const book of toRead) {
    if (book.saga_name) {
      const list = sagas.get(book.saga_name) ?? []
      list.push(book)
      sagas.set(book.saga_name, list)
    } else {
      rows.push({ kind: 'book', id: book.id, book })
    }
  }

  for (const [name, books] of sagas) {
    const sorted = [...books].sort((a, b) => (a.saga_volume ?? 0) - (b.saga_volume ?? 0))
    rows.push({ kind: 'saga', id: sagaRowId(name), name, books: sorted })
  }

  // Cada fila se ancla en la posición mínima de sus libros.
  return rows.sort((a, b) => {
    const pa = a.kind === 'book' ? (a.book.position ?? 0) : minPosition(a.books)
    const pb = b.kind === 'book' ? (b.book.position ?? 0) : minPosition(b.books)
    return pa - pb
  })
}

/** Aplana las filas (en su nuevo orden) a la lista de libros para repersistir position. */
export function flattenRows(rows: Row[]): Book[] {
  return rows.flatMap((row) => (row.kind === 'book' ? [row.book] : row.books))
}
