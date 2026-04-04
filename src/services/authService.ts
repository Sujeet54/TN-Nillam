import { supabase } from '../lib/supabase'
import { rateLimiter } from '../lib/rateLimiter'

export const authService = {
  async signInWithEmail(email: string, password: string) {
    if (!rateLimiter.check('login', email)) {
      throw new Error('Too many login attempts. Please try again in 5 minutes.')
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) {
      if (error.message.includes('Email not confirmed')) {
        throw new Error('Please check your email and click the confirmation link before signing in. Or use Google Sign-In instead.')
      }
      if (error.message.includes('Invalid login credentials')) {
        throw new Error('Invalid email or password. Please try again.')
      }
      throw error
    }
    rateLimiter.reset('login', email)
    return data
  },

  async signUpWithEmail(email: string, password: string, fullName: string, phone: string) {
    if (!rateLimiter.check('signup', email)) {
      throw new Error('Too many signup attempts. Please try again in 10 minutes.')
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
        },
      },
    })
    if (error) throw error
    return data
  },

  async signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) throw error
    return data
  },

  async resetPassword(email: string) {
    if (!rateLimiter.check('password_reset', email)) {
      throw new Error('Too many password reset requests. Please try again in 30 minutes.')
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw error
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async updateProfile(userId: string, updates: { full_name?: string; phone?: string; avatar_url?: string }) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error
    return data
  },
}
