import { useState } from 'react'
import type { Book } from '../types/book'
import { RatingStars } from './RatingStars'
import { ActionButton } from './ActionButton'

interface Props {
  book: Book
  saving: boolean
  onClose: () => void
  onConfirm: (rating: number) => void
}

/** Pide la calificación al marcar un libro como leído. */
export function RateModal({ book, saving, onClose, onConfirm }: Props) {
  const [rating, setRating] = useState(book.rating ?? 0)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-paper p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-serif text-lg font-semibold text-ink">¿Qué te pareció?</h2>
        <p className="mt-1 text-sm text-ink/70">{book.title}</p>
        <div className="my-4 flex justify-center">
          <RatingStars value={rating} onChange={setRating} />
        </div>
        <div className="flex justify-end gap-2">
          <ActionButton onClick={onClose} className="px-4 py-2 text-sm">
            Cancelar
          </ActionButton>
          <ActionButton
            variant="primary"
            disabled={rating === 0 || saving}
            onClick={() => onConfirm(rating)}
            className="px-4 py-2 text-sm"
          >
            {saving ? 'Guardando…' : 'Marcar como leído'}
          </ActionButton>
        </div>
      </div>
    </div>
  )
}
