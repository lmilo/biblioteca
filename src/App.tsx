import { useMemo, useRef, useState } from 'react'
import { isSupabaseConfigured } from './lib/supabase'
import { useBooks } from './hooks/useBooks'
import { useBookMutations } from './hooks/useBookMutations'
import { exportBooks, parseBackup } from './lib/backup'
import type { Book, BookInput, BookStatus } from './types/book'
import { Tabs, type Tab } from './components/Tabs'
import { ActionButton } from './components/ActionButton'
import { BookForm } from './components/BookForm'
import { RateModal } from './components/RateModal'
import { ConfirmModal } from './components/ConfirmModal'
import { ToRead } from './sections/ToRead'
import { Read } from './sections/Read'
import { WantToBuy } from './sections/WantToBuy'
import { Collection } from './sections/Collection'

export default function App() {
  const { data: books = [], isLoading, error } = useBooks()
  const m = useBookMutations()

  const [tab, setTab] = useState<Tab>('to_read')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Book | null>(null)
  const [rateBook, setRateBook] = useState<Book | null>(null)
  const [deleteBook, setDeleteBook] = useState<Book | null>(null)
  const [pendingImport, setPendingImport] = useState<BookInput[] | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const byStatus = (s: BookStatus) => books.filter((b) => b.status === s)
  const toRead = byStatus('to_read')
  const read = byStatus('read')
  const wantToBuy = byStatus('want_to_buy')
  const collection = useMemo(() => books.filter((b) => b.status !== 'want_to_buy'), [books])
  const sagas = useMemo(
    () =>
      [...new Set(books.map((b) => b.saga_name).filter((s): s is string => Boolean(s)))].sort(
        (a, b) => a.localeCompare(b, 'es'),
      ),
    [books],
  )

  const counts: Record<Tab, number> = {
    to_read: toRead.length,
    read: read.length,
    want_to_buy: wantToBuy.length,
    collection: collection.length,
  }

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (book: Book) => {
    setEditing(book)
    setFormOpen(true)
  }

  const handleSubmit = (input: BookInput) => {
    const onSuccess = () => setFormOpen(false)
    if (editing) m.update.mutate({ id: editing.id, changes: input }, { onSuccess })
    else m.create.mutate(input, { onSuccess })
  }

  const confirmDelete = () => {
    if (!deleteBook) return
    m.remove.mutate(deleteBook.id, { onSuccess: () => setDeleteBook(null) })
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setPendingImport(await parseBackup(file))
    } catch {
      alert('No se pudo leer el archivo de respaldo.')
    }
  }

  const confirmImport = () => {
    if (!pendingImport) return
    m.importMany.mutate(pendingImport, { onSuccess: () => setPendingImport(null) })
  }

  const defaultStatus: BookStatus = tab === 'collection' ? 'to_read' : tab

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-30 border-b border-shelf/15 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-serif text-xl font-semibold text-shelf">Mi Biblioteca</h1>
            <div className="flex items-center gap-1">
              <ActionButton onClick={() => exportBooks(books)} title="Exportar respaldo JSON">
                ⬇ Respaldo
              </ActionButton>
              <ActionButton onClick={() => fileInput.current?.click()} title="Importar respaldo JSON">
                ⬆ Importar
              </ActionButton>
              <input
                ref={fileInput}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleImport}
              />
              <ActionButton variant="primary" onClick={openAdd} className="px-3 py-1.5">
                + Agregar
              </ActionButton>
            </div>
          </div>
          <Tabs active={tab} onChange={setTab} counts={counts} />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-4">
        {!isSupabaseConfigured && (
          <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <strong>Supabase no está configurado.</strong> El buscador de libros funciona, pero para
            guardar tu biblioteca copia <code>.env.example</code> a <code>.env</code> con tu URL y
            anon key (ver README).
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">
            No se pudieron cargar los libros: {(error as Error).message}
          </div>
        )}

        {isLoading ? (
          <p className="py-12 text-center text-muted">Cargando tu biblioteca…</p>
        ) : (
          <>
            {tab === 'to_read' && (
              <ToRead
                books={toRead}
                onEdit={openEdit}
                onDelete={setDeleteBook}
                onMarkRead={setRateBook}
                onReorder={(ordered) => m.reorder.mutate(ordered)}
              />
            )}
            {tab === 'read' && <Read books={read} onEdit={openEdit} onDelete={setDeleteBook} />}
            {tab === 'want_to_buy' && (
              <WantToBuy
                books={wantToBuy}
                onEdit={openEdit}
                onDelete={setDeleteBook}
                onBought={(book) => m.markAsBought.mutate(book.id)}
              />
            )}
            {tab === 'collection' && (
              <Collection books={collection} onEdit={openEdit} onDelete={setDeleteBook} />
            )}
          </>
        )}
      </main>

      {formOpen && (
        <BookForm
          initial={editing}
          defaultStatus={defaultStatus}
          sagas={sagas}
          saving={m.create.isPending || m.update.isPending}
          onClose={() => setFormOpen(false)}
          onSubmit={handleSubmit}
        />
      )}

      {rateBook && (
        <RateModal
          book={rateBook}
          saving={m.markAsRead.isPending}
          onClose={() => setRateBook(null)}
          onConfirm={(rating) =>
            m.markAsRead.mutate(
              { id: rateBook.id, rating },
              { onSuccess: () => setRateBook(null) },
            )
          }
        />
      )}

      {deleteBook && (
        <ConfirmModal
          title="Borrar libro"
          danger
          confirmLabel="Borrar"
          loading={m.remove.isPending}
          message={
            <>
              ¿Seguro que quieres borrar <strong>«{deleteBook.title}»</strong>? Esta acción no se
              puede deshacer.
            </>
          }
          onCancel={() => setDeleteBook(null)}
          onConfirm={confirmDelete}
        />
      )}

      {pendingImport && (
        <ConfirmModal
          title="Importar respaldo"
          confirmLabel="Importar"
          loading={m.importMany.isPending}
          message={
            <>
              Se agregarán <strong>{pendingImport.length} libros</strong> desde el archivo. No
              reemplaza los actuales, se suman a tu biblioteca. ¿Continuar?
            </>
          }
          onCancel={() => setPendingImport(null)}
          onConfirm={confirmImport}
        />
      )}
    </div>
  )
}
