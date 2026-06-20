import { useState } from 'react'
import { ActionButton } from './ActionButton'
import { ConfirmModal } from './ConfirmModal'

interface Props {
  email: string
  displayName: string | null
  username: string | null
  savingName: boolean
  savingUsername: boolean
  usernameError: string | null
  deleting: boolean
  onSaveName: (name: string) => void
  onSaveUsername: (username: string) => void
  onSignOut: () => void
  onDeleteAccount: () => void
  onClose: () => void
}

const USERNAME_RE = /^[a-z0-9_]{3,20}$/

const inputClass =
  'w-full rounded-md border border-muted/40 bg-field px-3 py-2 text-sm outline-none focus:border-shelf focus:ring-1 focus:ring-shelf'

export function AccountPanel({
  email,
  displayName,
  username,
  savingName,
  savingUsername,
  usernameError,
  deleting,
  onSaveName,
  onSaveUsername,
  onSignOut,
  onDeleteAccount,
  onClose,
}: Props) {
  const [name, setName] = useState(displayName ?? '')
  const [user, setUser] = useState(username ?? '')
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const nameChanged = name.trim() !== (displayName ?? '').trim()
  const normalizedUser = user.trim().toLowerCase()
  const userValid = USERNAME_RE.test(normalizedUser)
  const userChanged = normalizedUser !== (username ?? '')
  const publicUrl = username ? `${window.location.origin}/u/${username}` : null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-2xl bg-paper shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-muted/20 px-5 py-3">
          <h2 className="font-serif text-lg font-semibold text-ink">Mi cuenta</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-md px-2 py-1 text-xl leading-none text-ink/50 hover:bg-ink/5"
          >
            ×
          </button>
        </header>

        <div className="space-y-5 px-5 py-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Correo</label>
            <p className="text-sm text-ink/70">{email}</p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Nombre para mostrar</label>
            <div className="flex gap-2">
              <input
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
              />
              <ActionButton
                variant="primary"
                disabled={!nameChanged || savingName}
                onClick={() => onSaveName(name.trim())}
                className="shrink-0 px-4 py-2 text-sm"
              >
                {savingName ? '…' : 'Guardar'}
              </ActionButton>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Usuario (para tu biblioteca pública)
            </label>
            <div className="flex gap-2">
              <div className="flex flex-1 items-center rounded-md border border-muted/40 bg-field px-3">
                <span className="text-sm text-muted">@</span>
                <input
                  className="w-full border-0 bg-transparent px-1 py-2 text-sm outline-none"
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                  placeholder="tu_usuario"
                />
              </div>
              <ActionButton
                variant="primary"
                disabled={!userValid || !userChanged || savingUsername}
                onClick={() => onSaveUsername(normalizedUser)}
                className="shrink-0 px-4 py-2 text-sm"
              >
                {savingUsername ? '…' : 'Guardar'}
              </ActionButton>
            </div>
            {usernameError ? (
              <p className="mt-1 text-xs text-red-600">{usernameError}</p>
            ) : (
              <p className="mt-1 text-xs text-muted">3–20: minúsculas, números y guion bajo.</p>
            )}
            {publicUrl && (
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-block text-sm text-shelf underline hover:text-shelf-dark"
              >
                Ver mi biblioteca pública ↗
              </a>
            )}
          </div>

          <div className="border-t border-muted/20 pt-4">
            <ActionButton onClick={onSignOut} className="w-full py-2.5 text-sm">
              Cerrar sesión
            </ActionButton>
          </div>

          <div className="rounded-lg border border-red-200 bg-red-50/50 p-3">
            <p className="text-sm font-medium text-red-800">Zona peligrosa</p>
            <p className="mt-1 text-xs text-red-700">
              Borra tu cuenta y todos tus libros de forma permanente.
            </p>
            <ActionButton
              variant="danger"
              onClick={() => setConfirmingDelete(true)}
              className="mt-2 px-3 py-1.5 text-sm"
            >
              Borrar mi cuenta
            </ActionButton>
          </div>
        </div>
      </div>

      {confirmingDelete && (
        <ConfirmModal
          title="Borrar cuenta"
          danger
          confirmLabel="Sí, borrar todo"
          loading={deleting}
          message={
            <>
              Esto elimina <strong>tu cuenta y todos tus libros</strong> de forma permanente. No se
              puede deshacer. ¿Seguro?
            </>
          }
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={onDeleteAccount}
        />
      )}
    </div>
  )
}
