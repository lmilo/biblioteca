export type BookStatus = 'to_read' | 'read' | 'want_to_buy'
export type BuyReason = 'saga' | 'new'
export type BookFormat = 'physical' | 'digital' | 'both'

export interface Book {
  id: string
  title: string
  author: string | null
  publisher: string | null
  status: BookStatus
  position: number | null
  rating: number | null
  saga_name: string | null
  saga_volume: number | null
  missing_prev: boolean
  buy_reason: BuyReason | null
  cover_url: string | null
  isbn: string | null
  notes: string | null
  format: BookFormat
  ebook_url: string | null
  finished_at: string | null
  is_public: boolean
  tags: string[]
  created_at: string
}

/** Campos editables por el usuario (todo menos id y created_at). */
export type BookInput = Omit<Book, 'id' | 'created_at'>

export const STATUS_LABELS: Record<BookStatus, string> = {
  to_read: 'Por leer',
  read: 'Leídos',
  want_to_buy: 'Quiero comprar',
}

export const FORMAT_LABELS: Record<BookFormat, string> = {
  physical: 'Físico',
  digital: 'Digital',
  both: 'Físico + Digital',
}
