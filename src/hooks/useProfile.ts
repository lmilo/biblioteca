import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export interface Profile {
  id: string
  username: string | null
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
}

const PROFILE_KEY = ['profile'] as const

/** Perfil del usuario autenticado (lo crea un trigger al registrarse). */
export function useProfile(userId: string | undefined) {
  const qc = useQueryClient()

  const query = useQuery({
    queryKey: [...PROFILE_KEY, userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId!).single()
      if (error) throw error
      return data as Profile
    },
  })

  const update = useMutation({
    mutationFn: async (changes: Partial<Pick<Profile, 'username' | 'display_name' | 'bio'>>) => {
      const { error } = await supabase.from('profiles').update(changes).eq('id', userId!)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [...PROFILE_KEY, userId] }),
  })

  return { profile: query.data ?? null, isLoading: query.isLoading, update }
}
