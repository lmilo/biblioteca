import { describe, expect, it } from 'vitest'
import { buildToReadRows, flattenRows } from '../lib/rows'
import { makeBook } from '../test/fixtures'

describe('buildToReadRows', () => {
  it('agrupa los tomos de una saga en una fila ordenada por volumen', () => {
    const rows = buildToReadRows([
      makeBook({ id: 's2', saga_name: 'X', saga_volume: 2, position: 2 }),
      makeBook({ id: 'solo', position: 1 }),
      makeBook({ id: 's1', saga_name: 'X', saga_volume: 1, position: 3 }),
    ])
    expect(rows.map((r) => r.kind)).toEqual(['book', 'saga'])
    const saga = rows[1]
    expect(saga.kind === 'saga' && saga.books.map((b) => b.id)).toEqual(['s1', 's2'])
  })

  it('ancla la saga en la posición mínima de sus tomos', () => {
    const rows = buildToReadRows([
      makeBook({ id: 'a', position: 5 }),
      makeBook({ id: 's1', saga_name: 'X', saga_volume: 1, position: 2 }),
    ])
    expect(rows[0].kind).toBe('saga')
  })

  it('flattenRows aplana en el orden de las filas', () => {
    const rows = buildToReadRows([
      makeBook({ id: 'a', position: 1 }),
      makeBook({ id: 's1', saga_name: 'X', saga_volume: 1, position: 2 }),
      makeBook({ id: 's2', saga_name: 'X', saga_volume: 2, position: 3 }),
    ])
    expect(flattenRows(rows).map((b) => b.id)).toEqual(['a', 's1', 's2'])
  })
})
