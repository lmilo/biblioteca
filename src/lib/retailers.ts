import type { Book } from '../types/book'

// Librerías colombianas. NO hay API pública de inventario/precios, así que
// generamos enlaces de búsqueda (deep links): un toque abre la tienda con el
// libro ya buscado. Robusto, gratis, sin scraping. Patrones verificados.
export interface Retailer {
  id: string
  name: string
  buildUrl: (book: Pick<Book, 'title' | 'author' | 'isbn'>) => string
}

const term = (book: Pick<Book, 'title' | 'author' | 'isbn'>) =>
  book.isbn?.trim() || [book.title, book.author].filter(Boolean).join(' ')

export const RETAILERS: Retailer[] = [
  {
    id: 'buscalibre',
    name: 'Buscalibre',
    buildUrl: (b) => `https://www.buscalibre.com.co/libros/search?q=${encodeURIComponent(term(b))}`,
  },
  {
    id: 'panamericana',
    name: 'Panamericana',
    buildUrl: (b) => `https://www.panamericana.com.co/${encodeURIComponent(term(b))}?map=ft`,
  },
  {
    id: 'libreria-nacional',
    name: 'Librería Nacional',
    buildUrl: (b) => `https://www.librerianacional.com/${encodeURIComponent(term(b))}?map=ft`,
  },
]
