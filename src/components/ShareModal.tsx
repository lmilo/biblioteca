import { useState } from 'react'
import type { Book } from '../types/book'
import { useShare } from '../hooks/useShare'
import { ActionButton } from './ActionButton'

interface Props {
  book: Book
  onClose: () => void
}

const inputClass =
  'w-full rounded-md border border-muted/40 bg-white px-3 py-2 text-sm outline-none focus:border-shelf focus:ring-1 focus:ring-shelf'

export function ShareModal({ book, onClose }: Props) {
  const share = useShare()
  const [note, setNote] = useState('')
  const [url, setUrl] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const generate = () => {
    share.mutate(
      { book, note: note.trim() || null },
      { onSuccess: (token) => setUrl(`${window.location.origin}/s/${token}`) },
    )
  }

  const copy = async () => {
    if (!url) return
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const nativeShare = () => {
    if (url && navigator.share) {
      navigator.share({ title: book.title, text: `Te recomiendo «${book.title}»`, url })
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-2xl bg-paper p-5 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-serif text-lg font-semibold text-ink">Compartir recomendación</h2>
        <p className="mt-1 text-sm text-ink/70">«{book.title}»</p>

        {url ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-ink/70">¡Listo! Comparte este enlace:</p>
            <div className="flex gap-2">
              <input readOnly value={url} className={inputClass} onFocus={(e) => e.target.select()} />
              <ActionButton variant="primary" onClick={copy} className="shrink-0 px-3 py-2 text-sm">
                {copied ? '¡Copiado!' : 'Copiar'}
              </ActionButton>
            </div>
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <ActionButton onClick={nativeShare} className="w-full py-2 text-sm">
                Compartir…
              </ActionButton>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">
                Tu nota (opcional)
              </label>
              <textarea
                className={inputClass}
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Por qué lo recomiendas…"
              />
            </div>
            {share.isError && (
              <p className="text-sm text-red-600">No se pudo crear el enlace. Intenta de nuevo.</p>
            )}
            <ActionButton
              variant="primary"
              onClick={generate}
              disabled={share.isPending}
              className="w-full py-2.5 text-sm"
            >
              {share.isPending ? 'Generando…' : 'Generar enlace'}
            </ActionButton>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full text-sm text-ink/50 hover:text-ink"
        >
          Cerrar
        </button>
      </div>
    </div>
  )
}
