import type { ReactNode } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface Props {
  id: string
  children: (handle: ReactNode, isDragging: boolean) => ReactNode
}

/** Envuelve una fila ordenable y entrega un "handle" de arrastre ya cableado. */
export function SortableRow({ id, children }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  }

  const handle = (
    <button
      type="button"
      aria-label="Arrastrar para reordenar"
      className="dnd-handle flex w-6 shrink-0 cursor-grab touch-none items-center justify-center text-muted hover:text-ink active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <svg width="14" height="20" viewBox="0 0 14 20" fill="currentColor" aria-hidden>
        <circle cx="4" cy="4" r="1.6" />
        <circle cx="10" cy="4" r="1.6" />
        <circle cx="4" cy="10" r="1.6" />
        <circle cx="10" cy="10" r="1.6" />
        <circle cx="4" cy="16" r="1.6" />
        <circle cx="10" cy="16" r="1.6" />
      </svg>
    </button>
  )

  return (
    <div ref={setNodeRef} style={style}>
      {children(handle, isDragging)}
    </div>
  )
}
