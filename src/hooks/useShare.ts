import { useMutation } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { getSynopsis } from '../lib/synopsis'
import type { Book } from '../types/book'

/** Crea un share (snapshot del libro + sinopsis) y devuelve su token. */
export function useShare() {
  return useMutation({
    mutationFn: async ({ book, note }: { book: Book; note: string | null }): Promise<string> => {
      const synopsis = await getSynopsis({
        isbn: book.isbn,
        title: book.title,
        author: book.author,
      })
      const { data, error } = await supabase
        .from('shares')
        .insert({
          title: book.title,
          author: book.author,
          publisher: book.publisher,
          cover_url: book.cover_url,
          isbn: book.isbn,
          synopsis,
          note,
        })
        .select('token')
        .single()
      if (error) throw error
      return (data as { token: string }).token
    },
  })
}
