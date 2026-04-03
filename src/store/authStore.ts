import { create } from 'zustand'
import type { UserProfile } from '../types'
import { supabase } from '../lib/supabase'

interface AuthState {
  user: UserProfile | null
  session: any | null
  loading: boolean
  setUser: (user: UserProfile | null) => void
  setSession: (session: any | null) => void
  setLoading: (loading: boolean) => void
  signOut: () => Promise<void>
  checkSession: () => Promise<void>
  fetchProfile: (userId: string) => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  loading: true,

  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
  setLoading: (loading) => set({ loading }),

  checkSession: async () => {
    set({ loading: true })
    const { data: { session } } = await supabase.auth.getSession()
    set({ session })

    if (session?.user) {
      await get().fetchProfile(session.user.id)
    } else {
      set({ user: null })
    }
    set({ loading: false })
  },

  fetchProfile: async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
      set({ user: null })
      return
    }

    set({ user: data as UserProfile })
  },

  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, session: null })
    window.location.href = '/'
  },
}))
