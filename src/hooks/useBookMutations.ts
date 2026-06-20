import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Book, BookInput } from '../types/book'
import { BOOKS_KEY } from './useBooks'

function nextPosition(books: Book[]): number {
  const positions = books
    .filter((b) => b.status === 'to_read' && b.position != null)
    .map((b) => b.position as number)
  return positions.length ? Math.max(...positions) + 1 : 1
}

export function useBookMutations() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: BOOKS_KEY })

  const create = useMutation({
    mutationFn: async (input: BookInput) => {
      const current = qc.getQueryData<Book[]>(BOOKS_KEY) ?? []
      const payload = {
        ...input,
        position: input.status === 'to_read' ? nextPosition(current) : null,
      }
      const { data, error } = await supabase.from('books').insert(payload).select().single()
      if (error) throw error
      return data as Book
    },
    onSuccess: invalidate,
  })

  const update = useMutation({
    mutationFn: async ({ id, changes }: { id: string; changes: Partial<BookInput> }) => {
      const { data, error } = await supabase
        .from('books')
        .update(changes)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data as Book
    },
    onSuccess: invalidate,
  })

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('books').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  /** Marca un "por leer" como leído con su calificación. */
  const markAsRead = useMutation({
    mutationFn: async ({ id, rating }: { id: string; rating: number }) => {
      const { error } = await supabase
        .from('books')
        .update({ status: 'read', rating, position: null, finished_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  /** Mueve un "quiero comprar" a la colección (por leer), al final de la pila. */
  const markAsBought = useMutation({
    mutationFn: async (id: string) => {
      const current = qc.getQueryData<Book[]>(BOOKS_KEY) ?? []
      const { error } = await supabase
        .from('books')
        .update({ status: 'to_read', position: nextPosition(current), buy_reason: null })
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  /**
   * Persiste el nuevo orden de la pila "por leer".
   * Recibe la lista ya ordenada y reescribe position = índice + 1.
   * Optimista: actualiza el cache al instante para un drag fluido.
   */
  const reorder = useMutation({
    mutationFn: async (orderedToRead: Book[]) => {
      const updates = orderedToRead.map((book, i) =>
        supabase.from('books').update({ position: i + 1 }).eq('id', book.id),
      )
      const results = await Promise.all(updates)
      const failed = results.find((r) => r.error)
      if (failed?.error) throw failed.error
    },
    onMutate: async (orderedToRead) => {
      await qc.cancelQueries({ queryKey: BOOKS_KEY })
      const previous = qc.getQueryData<Book[]>(BOOKS_KEY)
      const posById = new Map(orderedToRead.map((b, i) => [b.id, i + 1]))
      qc.setQueryData<Book[]>(BOOKS_KEY, (old) =>
        (old ?? []).map((b) => (posById.has(b.id) ? { ...b, position: posById.get(b.id)! } : b)),
      )
      return { previous }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(BOOKS_KEY, ctx.previous)
    },
    onSettled: invalidate,
  })

  /** Importa una lista de libros desde un respaldo JSON. */
  const importMany = useMutation({
    mutationFn: async (books: BookInput[]) => {
      if (books.length === 0) return
      const { error } = await supabase.from('books').insert(books)
      if (error) throw error
    },
    onSuccess: invalidate,
  })

  return { create, update, remove, markAsRead, markAsBought, reorder, importMany }
}
