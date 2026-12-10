import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ToRead } from '../sections/ToRead'
import { makeBook } from '../test/fixtures'

describe('ToRead', () => {
  it('muestra la pila con su posición y marca como leído', async () => {
    const onMarkRead = vi.fn()
    const book = makeBook({ title: 'Hobbit', position: 1 })
    render(
      <ToRead
        books={[book]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onMarkRead={onMarkRead}
        onShare={vi.fn()}
        onReorder={vi.fn()}
      />,
    )
    expect(screen.getByText('Hobbit')).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Leído' }))
    expect(onMarkRead).toHaveBeenCalledWith(book)
  })

  it('muestra el estado vacío', () => {
    render(
      <ToRead
        books={[]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onMarkRead={vi.fn()}
        onShare={vi.fn()}
        onReorder={vi.fn()}
      />,
    )
    expect(screen.getByText(/pila de lectura está vacía/)).toBeInTheDocument()
  })
})
