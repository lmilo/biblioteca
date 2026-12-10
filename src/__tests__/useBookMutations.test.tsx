import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { makeBook } from '../test/fixtures'

// Supabase mockeado: ninguna prueba toca una base real.
const calls: { table: string; op: string; payload?: unknown; id?: string }[] = []

vi.mock('../lib/supabase', () => {
  const builder = (op: string, payload?: unknown) => ({
    eq: (_col: string, id: string) => {
      calls.push({ table: 'books', op, payload, id })
      return Promise.resolve({ error: null })
    },
  })
  return {
    supabase: {
      from: () => ({
        update: (payload: unknown) => builder('update', payload),
      }),
    },
  }
})

import { useBookMutations } from '../hooks/useBookMutations'
import { BOOKS_KEY } from '../hooks/useBooks'

function wrapperWith(qc: QueryClient) {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  )
}

describe('useBookMutations', () => {
  beforeEach(() => {
    calls.length = 0
  })

  it('markAsRead pasa el libro a leído con calificación y sin posición', async () => {
    const qc = new QueryClient()
    const { result } = renderHook(() => useBookMutations(), { wrapper: wrapperWith(qc) })
    await act(() => result.current.markAsRead.mutateAsync({ id: 'x', rating: 4 }))
    expect(calls).toHaveLength(1)
    expect(calls[0]).toMatchObject({
      op: 'update',
      id: 'x',
      payload: { status: 'read', rating: 4, position: null },
    })
    expect((calls[0].payload as { finished_at: string }).finished_at).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })

  it('markAsBought pone el libro al final de la pila por leer', async () => {
    const qc = new QueryClient()
    qc.setQueryData(BOOKS_KEY, [
      makeBook({ status: 'to_read', position: 3 }),
      makeBook({ status: 'to_read', position: 7 }),
    ])
    const { result } = renderHook(() => useBookMutations(), { wrapper: wrapperWith(qc) })
    await act(() => result.current.markAsBought.mutateAsync('w'))
    expect(calls[0].payload).toMatchObject({ status: 'to_read', position: 8, buy_reason: null })
  })

  it('reorder reescribe position = índice + 1 y actualiza el caché al instante', async () => {
    const a = makeBook({ id: 'a', position: 1 })
    const b = makeBook({ id: 'b', position: 2 })
    const qc = new QueryClient()
    qc.setQueryData(BOOKS_KEY, [a, b])
    const { result } = renderHook(() => useBookMutations(), { wrapper: wrapperWith(qc) })
    act(() => result.current.reorder.mutate([b, a]))
    await waitFor(() => expect(result.current.reorder.isSuccess).toBe(true))
    expect(calls.map((c) => [c.id, (c.payload as { position: number }).position])).toEqual([
      ['b', 1],
      ['a', 2],
    ])
  })
})
