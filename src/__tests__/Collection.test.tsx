import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Collection } from '../sections/Collection'
import { makeBook } from '../test/fixtures'

const books = [
  makeBook({ id: 'a', title: 'Dune', author: 'Frank Herbert', status: 'read', tags: ['scifi'] }),
  makeBook({ id: 'b', title: 'Nyxia', author: 'Scott Reintgen', saga_name: 'Nyxia', tags: ['scifi', 'ya'] }),
  makeBook({ id: 'c', title: 'Cien años de soledad', author: 'García Márquez', format: 'digital' }),
]

function setup() {
  const handlers = { onEdit: vi.fn(), onDelete: vi.fn(), onShare: vi.fn() }
  render(<Collection books={books} {...handlers} />)
  return { user: userEvent.setup(), ...handlers }
}

const titles = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)

describe('Collection: búsqueda y filtros', () => {
  it('lista todo ordenado por título', () => {
    setup()
    expect(titles()).toEqual(['Cien años de soledad', 'Dune', 'Nyxia'])
  })

  it('busca por autor sin distinguir mayúsculas', async () => {
    const { user } = setup()
    await user.type(screen.getByRole('searchbox'), 'HERBERT')
    expect(titles()).toEqual(['Dune'])
  })

  it('busca por nombre de saga', async () => {
    const { user } = setup()
    await user.type(screen.getByRole('searchbox'), 'nyx')
    expect(titles()).toEqual(['Nyxia'])
  })

  it('filtra por estado', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Leídos' }))
    expect(titles()).toEqual(['Dune'])
  })

  it('filtra por formato digital', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Digitales' }))
    expect(titles()).toEqual(['Cien años de soledad'])
  })

  it('filtra por etiqueta y la quita al repetir el clic', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: '#ya' }))
    expect(titles()).toEqual(['Nyxia'])
    await user.click(screen.getByRole('button', { name: '#ya' }))
    expect(titles()).toHaveLength(3)
  })

  it('muestra el estado vacío cuando nada coincide', async () => {
    const { user } = setup()
    await user.type(screen.getByRole('searchbox'), 'zzzz')
    expect(screen.getByText('Ningún libro coincide con tu búsqueda.')).toBeInTheDocument()
  })

  it('dispara las acciones del libro', async () => {
    const { user, onDelete } = setup()
    await user.click(screen.getAllByRole('button', { name: 'Borrar' })[0])
    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ title: 'Cien años de soledad' }))
  })
})
