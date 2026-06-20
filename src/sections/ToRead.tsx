import { useMemo } from 'react'
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Book } from '../types/book'
import { buildToReadRows, flattenRows } from '../lib/rows'
import { BookCard } from '../components/BookCard'
import { SagaGroup } from '../components/SagaGroup'
import { SortableRow } from '../components/SortableRow'
import { ActionButton } from '../components/ActionButton'
import { EmptyState } from '../components/EmptyState'

interface Props {
  books: Book[]
  onEdit: (book: Book) => void
  onDelete: (book: Book) => void
  onMarkRead: (book: Book) => void
  onShare: (book: Book) => void
  onReorder: (orderedToRead: Book[]) => void
}

export function ToRead({ books, onEdit, onDelete, onMarkRead, onShare, onReorder }: Props) {
  const rows = useMemo(() => buildToReadRows(books), [books])
  const rowIds = useMemo(() => rows.map((r) => r.id), [rows])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = rowIds.indexOf(String(active.id))
    const newIndex = rowIds.indexOf(String(over.id))
    if (oldIndex === -1 || newIndex === -1) return
    onReorder(flattenRows(arrayMove(rows, oldIndex, newIndex)))
  }

  const actions = (book: Book) => (
    <>
      <ActionButton variant="primary" onClick={() => onMarkRead(book)}>
        Leído
      </ActionButton>
      <ActionButton onClick={() => onShare(book)}>Compartir</ActionButton>
      <ActionButton onClick={() => onEdit(book)}>Editar</ActionButton>
      <ActionButton variant="danger" onClick={() => onDelete(book)}>
        Borrar
      </ActionButton>
    </>
  )

  if (books.length === 0) {
    return <EmptyState text="Tu pila de lectura está vacía. Agrega un libro para empezar." />
  }

  return (
    <>
      <p className="mb-3 text-sm text-muted">
        Arrastra con el icono <span className="font-bold">⠿</span> para reordenar. Las sagas se
        mueven completas y se leen en orden.
      </p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={rowIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {rows.map((row) => (
              <SortableRow key={row.id} id={row.id}>
                {(handle) =>
                  row.kind === 'book' ? (
                    <BookCard
                      book={row.book}
                      position={row.book.position ?? undefined}
                      dragHandle={handle}
                      actions={actions(row.book)}
                    />
                  ) : (
                    <SagaGroup
                      name={row.name}
                      books={row.books}
                      dragHandle={handle}
                      renderActions={actions}
                    />
                  )
                }
              </SortableRow>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </>
  )
}
