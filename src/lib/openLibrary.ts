// Open Library Search API — gratis, sin API key, con CORS habilitado.
// Docs: https://openlibrary.org/dev/docs/api/search

export interface OpenLibraryResult {
  key: string
  title: string
  author: string | null
  publisher: string | null
  coverUrl: string | null
  isbn: string | null
  year: number | null
}

interface RawDoc {
  key: string
  title?: string
  author_name?: string[]
  publisher?: string[]
  cover_i?: number
  isbn?: string[]
  first_publish_year?: number
}

export function coverUrl(coverId: number, size: 'S' | 'M' | 'L' = 'M'): string {
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`
}

export async function searchBooks(
  query: string,
  signal?: AbortSignal,
): Promise<OpenLibraryResult[]> {
  const q = query.trim()
  if (!q) return []

  const params = new URLSearchParams({
    q,
    limit: '12',
    fields: 'key,title,author_name,publisher,cover_i,isbn,first_publish_year',
  })

  const res = await fetch(`https://openlibrary.org/search.json?${params}`, { signal })
  if (!res.ok) throw new Error(`Open Library respondió ${res.status}`)

  const data: { docs: RawDoc[] } = await res.json()
  return data.docs.map(mapDoc)
}

function mapDoc(doc: RawDoc): OpenLibraryResult {
  return {
    key: doc.key,
    title: doc.title ?? 'Sin título',
    author: doc.author_name?.[0] ?? null,
    publisher: doc.publisher?.[0] ?? null,
    coverUrl: doc.cover_i ? coverUrl(doc.cover_i) : null,
    isbn: doc.isbn?.[0] ?? null,
    year: doc.first_publish_year ?? null,
  }
}

/** Busca un libro por ISBN exacto (para el escáner de código de barras). */
export async function getByIsbn(isbn: string, signal?: AbortSignal): Promise<OpenLibraryResult | null> {
  const clean = isbn.replace(/[^0-9Xx]/g, '')
  if (!clean) return null

  const params = new URLSearchParams({
    isbn: clean,
    limit: '1',
    fields: 'key,title,author_name,publisher,cover_i,isbn,first_publish_year',
  })
  const res = await fetch(`https://openlibrary.org/search.json?${params}`, { signal })
  if (!res.ok) throw new Error(`Open Library respondió ${res.status}`)

  const data: { docs: RawDoc[] } = await res.json()
  const doc = data.docs[0]
  if (!doc) return { key: `isbn:${clean}`, title: '', author: null, publisher: null, coverUrl: null, isbn: clean, year: null }
  return { ...mapDoc(doc), isbn: doc.isbn?.[0] ?? clean }
}
