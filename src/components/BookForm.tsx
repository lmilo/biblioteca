import { lazy, Suspense, useState } from 'react'
import type { Book, BookInput, BookStatus, BookFormat } from '../types/book'
import { STATUS_LABELS, FORMAT_LABELS } from '../types/book'
import type { OpenLibraryResult } from '../lib/openLibrary'
import { getByIsbn } from '../lib/openLibrary'
import { BookSearch } from './BookSearch'

// Carga diferida: @zxing es pesado y solo se necesita al escanear.
const IsbnScanner = lazy(() =>
  import('./IsbnScanner').then((m) => ({ default: m.IsbnScanner })),
)
import { RatingStars } from './RatingStars'
import { ActionButton } from './ActionButton'
import { SagaSelect } from './SagaSelect'
import { SynopsisPreview } from './SynopsisPreview'
import { uploadCover } from '../lib/storage'
import { Icon } from './Icon'

interface Props {
  initial?: Book | null
  defaultStatus: BookStatus
  /** Sagas existentes para elegir y evitar typos. */
  sagas: string[]
  /** Para subir la foto de portada a su carpeta en Storage. */
  userId: string
  saving: boolean
  onClose: () => void
  onSubmit: (input: BookInput) => void
}

function emptyInput(status: BookStatus): BookInput {
  return {
    title: '',
    author: null,
    publisher: null,
    status,
    position: null,
    rating: null,
    saga_name: null,
    saga_volume: null,
    missing_prev: false,
    buy_reason: status === 'want_to_buy' ? 'new' : null,
    cover_url: null,
    isbn: null,
    notes: null,
    format: 'physical',
    ebook_url: null,
    finished_at: null,
    is_public: false,
    tags: [],
  }
}

// Solo convierte vacío -> null. NO recorta mientras se escribe (si no, no
// podrías teclear espacios). El trim final se hace al guardar.
const emptyToNull = (v: string) => (v === '' ? null : v)
const trimOrNull = (v: string | null) => {
  const t = v?.trim() ?? ''
  return t === '' ? null : t
}

const inputClass =
  'w-full rounded-md border border-muted/40 bg-field px-3 py-2 text-sm outline-none focus:border-shelf focus:ring-1 focus:ring-shelf'

export function BookForm({
  initial,
  defaultStatus,
  sagas,
  userId,
  saving,
  onClose,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<BookInput>(() =>
    initial
      ? {
          title: initial.title,
          author: initial.author,
          publisher: initial.publisher,
          status: initial.status,
          position: initial.position,
          rating: initial.rating,
          saga_name: initial.saga_name,
          saga_volume: initial.saga_volume,
          missing_prev: initial.missing_prev,
          buy_reason: initial.buy_reason,
          cover_url: initial.cover_url,
          isbn: initial.isbn,
          notes: initial.notes,
          format: initial.format,
          ebook_url: initial.ebook_url,
          finished_at: initial.finished_at,
          is_public: initial.is_public,
          tags: initial.tags,
        }
      : emptyInput(defaultStatus),
  )

  const set = <K extends keyof BookInput>(key: K, value: BookInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  // Texto crudo de etiquetas para no recortar comas mientras se escribe.
  const [tagsText, setTagsText] = useState(() => (initial?.tags ?? []).join(', '))

  const [scannerOpen, setScannerOpen] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setUploadError(null)
    try {
      const url = await uploadCover(file, userId)
      set('cover_url', url)
    } catch {
      setUploadError('No se pudo subir la foto. ¿Corriste la migración de Storage?')
    } finally {
      setUploading(false)
    }
  }

  const prefill = (r: OpenLibraryResult) =>
    setForm((f) => ({
      ...f,
      title: r.title,
      author: r.author,
      publisher: r.publisher,
      cover_url: r.coverUrl,
      isbn: r.isbn,
    }))

  const handleScan = async (isbn: string) => {
    setScannerOpen(false)
    setScanning(true)
    try {
      const r = await getByIsbn(isbn)
      if (r?.title) prefill(r)
      else set('isbn', isbn)
    } catch {
      set('isbn', isbn)
    } finally {
      setScanning(false)
    }
  }

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    const saga_name = trimOrNull(form.saga_name)
    onSubmit({
      ...form,
      title: form.title.trim(),
      author: trimOrNull(form.author),
      publisher: trimOrNull(form.publisher),
      saga_name,
      saga_volume: saga_name ? form.saga_volume : null,
      missing_prev: saga_name ? form.missing_prev : false,
      isbn: trimOrNull(form.isbn),
      cover_url: trimOrNull(form.cover_url),
      notes: trimOrNull(form.notes),
      buy_reason: form.status === 'want_to_buy' ? form.buy_reason : null,
      rating: form.status === 'read' ? form.rating : null,
      finished_at: form.status === 'read' ? form.finished_at : null,
      ebook_url: form.format === 'physical' ? null : trimOrNull(form.ebook_url),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-paper shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-muted/20 px-5 py-3">
          <h2 className="font-serif text-lg font-semibold text-ink">
            {initial ? 'Editar libro' : 'Agregar libro'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-md px-2 py-1 text-xl leading-none text-ink/50 hover:bg-ink/5"
          >
            ×
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {!initial && (
            <>
              <BookSearch onSelect={prefill} />
              <ActionButton
                onClick={() => setScannerOpen(true)}
                disabled={scanning}
                className="w-full border border-shelf/30 py-2 text-sm text-shelf"
              >
                {scanning ? 'Buscando por ISBN…' : <><Icon name="camera" className="mr-1 h-4 w-4 align-[-3px]" />Escanear ISBN</>}
              </ActionButton>
            </>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Título *</label>
            <input
              className={inputClass}
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Autor</label>
              <input
                className={inputClass}
                value={form.author ?? ''}
                onChange={(e) => set('author', emptyToNull(e.target.value))}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Editorial</label>
              <input
                className={inputClass}
                value={form.publisher ?? ''}
                onChange={(e) => set('publisher', emptyToNull(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Sección</label>
            <select
              className={inputClass}
              value={form.status}
              onChange={(e) => set('status', e.target.value as BookStatus)}
            >
              {(Object.keys(STATUS_LABELS) as BookStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          {form.status === 'read' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Calificación</label>
                <RatingStars value={form.rating} onChange={(v) => set('rating', v)} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">
                  Fecha en que lo terminaste
                </label>
                <input
                  type="date"
                  className={inputClass}
                  value={form.finished_at ? form.finished_at.slice(0, 10) : ''}
                  onChange={(e) =>
                    set('finished_at', e.target.value ? new Date(e.target.value).toISOString() : null)
                  }
                />
              </div>
            </div>
          )}

          {form.status === 'want_to_buy' && (
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Motivo</label>
              <select
                className={inputClass}
                value={form.buy_reason ?? 'new'}
                onChange={(e) => set('buy_reason', e.target.value as 'saga' | 'new')}
              >
                <option value="new">Libro nuevo</option>
                <option value="saga">Completar saga</option>
              </select>
            </div>
          )}

          <fieldset className="rounded-md border border-muted/30 p-3">
            <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Saga (opcional)
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-ink">Saga</label>
                <SagaSelect
                  value={form.saga_name}
                  options={sagas}
                  onChange={(v) => set('saga_name', v)}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Tomo Nº</label>
                <input
                  type="number"
                  min={1}
                  className={inputClass}
                  value={form.saga_volume ?? ''}
                  onChange={(e) =>
                    set('saga_volume', e.target.value === '' ? null : Number(e.target.value))
                  }
                />
              </div>
            </div>
            {form.saga_name && (
              <label className="mt-2 flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.missing_prev}
                  onChange={(e) => set('missing_prev', e.target.checked)}
                  className="h-4 w-4 rounded border-muted accent-shelf"
                />
                Me falta el tomo anterior de esta saga
              </label>
            )}
          </fieldset>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">ISBN</label>
              <input
                className={inputClass}
                value={form.isbn ?? ''}
                onChange={(e) => set('isbn', emptyToNull(e.target.value))}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Portada</label>
              <input
                className={inputClass}
                placeholder="URL de portada"
                value={form.cover_url ?? ''}
                onChange={(e) => set('cover_url', emptyToNull(e.target.value))}
              />
              <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-shelf hover:text-shelf-dark">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handlePhoto}
                  disabled={uploading}
                />
                {uploading ? 'Subiendo…' : <><Icon name="camera" className="mr-1 h-4 w-4 align-[-3px]" />Tomar / subir foto</>}
              </label>
              {uploadError && <p className="mt-1 text-xs text-red-600">{uploadError}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Formato</label>
              <select
                className={inputClass}
                value={form.format}
                onChange={(e) => set('format', e.target.value as BookFormat)}
              >
                {(Object.keys(FORMAT_LABELS) as BookFormat[]).map((f) => (
                  <option key={f} value={f}>
                    {FORMAT_LABELS[f]}
                  </option>
                ))}
              </select>
            </div>
            {form.format !== 'physical' && (
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Link del ebook</label>
                <input
                  className={inputClass}
                  placeholder="https://…"
                  value={form.ebook_url ?? ''}
                  onChange={(e) => set('ebook_url', emptyToNull(e.target.value))}
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">Notas</label>
            <textarea
              className={inputClass}
              rows={2}
              value={form.notes ?? ''}
              onChange={(e) => set('notes', emptyToNull(e.target.value))}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              Etiquetas (separadas por coma)
            </label>
            <input
              className={inputClass}
              placeholder="ficción, terror, colombiano…"
              value={tagsText}
              onChange={(e) => {
                setTagsText(e.target.value)
                set(
                  'tags',
                  e.target.value
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
                )
              }}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.is_public}
              onChange={(e) => set('is_public', e.target.checked)}
              className="h-4 w-4 rounded border-muted accent-shelf"
            />
            Mostrar en mi biblioteca pública
          </label>

          <SynopsisPreview isbn={form.isbn} title={form.title} author={form.author} />
        </form>

        <footer className="flex justify-end gap-2 border-t border-muted/20 px-5 py-3">
          <ActionButton onClick={onClose} className="px-4 py-2 text-sm">
            Cancelar
          </ActionButton>
          <ActionButton
            variant="primary"
            onClick={handleSubmit}
            disabled={saving || !form.title.trim()}
            className="px-4 py-2 text-sm"
          >
            {saving ? 'Guardando…' : 'Guardar'}
          </ActionButton>
        </footer>
      </div>

      {scannerOpen && (
        <Suspense fallback={null}>
          <IsbnScanner onDetected={handleScan} onClose={() => setScannerOpen(false)} />
        </Suspense>
      )}
    </div>
  )
}
