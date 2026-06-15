import type { ReactNode } from 'react'
import { ActionButton } from './ActionButton'

interface Props {
  title: string
  message: ReactNode
  confirmLabel?: string
  danger?: boolean
  loading?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmModal({
  title,
  message,
  confirmLabel = 'Confirmar',
  danger = false,
  loading = false,
  onCancel,
  onConfirm,
}: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-paper p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-serif text-lg font-semibold text-ink">{title}</h2>
        <div className="mt-2 text-sm text-ink/70">{message}</div>
        <div className="mt-5 flex justify-end gap-2">
          <ActionButton onClick={onCancel} className="px-4 py-2 text-sm">
            Cancelar
          </ActionButton>
          <ActionButton
            variant={danger ? 'danger' : 'primary'}
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 text-sm ${danger ? 'bg-red-600 text-white hover:bg-red-700' : ''}`}
          >
            {loading ? 'Procesando…' : confirmLabel}
          </ActionButton>
        </div>
      </div>
    </div>
  )
}
