import type { Book, BookInput } from '../types/book'

/** Descarga toda la biblioteca como JSON (red de seguridad / respaldo manual). */
export function exportBooks(books: Book[]) {
  const blob = new Blob([JSON.stringify(books, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `biblioteca-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

/** Lee un archivo JSON exportado y devuelve los libros listos para insertar. */
export async function parseBackup(file: File): Promise<BookInput[]> {
  const text = await file.text()
  const data = JSON.parse(text)
  if (!Array.isArray(data)) throw new Error('El archivo no contiene una lista de libros.')
  return data.map((b: Partial<Book>) => ({
    title: String(b.title ?? '').trim(),
    author: b.author ?? null,
    publisher: b.publisher ?? null,
    status: b.status ?? 'to_read',
    position: b.position ?? null,
    rating: b.rating ?? null,
    saga_name: b.saga_name ?? null,
    saga_volume: b.saga_volume ?? null,
    missing_prev: Boolean(b.missing_prev),
    buy_reason: b.buy_reason ?? null,
    cover_url: b.cover_url ?? null,
    isbn: b.isbn ?? null,
    notes: b.notes ?? null,
    format: b.format ?? 'physical',
    ebook_url: b.ebook_url ?? null,
    finished_at: b.finished_at ?? null,
    is_public: Boolean(b.is_public),
    tags: Array.isArray(b.tags) ? b.tags : [],
  })) as BookInput[]
}
