import type { Book } from '../types/book'

let n = 0

/** Libro ficticio con valores por defecto; sobreescribe lo que necesite cada test. */
export function makeBook(overrides: Partial<Book> = {}): Book {
  n += 1
  return {
    id: `b${n}`,
    title: `Libro ${n}`,
    author: null,
    publisher: null,
    status: 'to_read',
    position: n,
    rating: null,
    saga_name: null,
    saga_volume: null,
    missing_prev: false,
    buy_reason: null,
    cover_url: null,
    isbn: null,
    notes: null,
    format: 'physical',
    ebook_url: null,
    finished_at: null,
    is_public: false,
    tags: [],
    created_at: '2026-01-01T00:00:00Z',
    ...overrides,
  }
}
