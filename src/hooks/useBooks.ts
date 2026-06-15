import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Book } from '../types/book'

export const BOOKS_KEY = ['books'] as const

async function fetchBooks(): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .order('position', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: true })

  if (error) throw error
  return data as Book[]
}

/** Una sola query con TODOS los libros; las secciones se derivan en cliente. */
export function useBooks() {
  return useQuery({ queryKey: BOOKS_KEY, queryFn: fetchBooks })
}
