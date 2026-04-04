import { createClient } from '@supabase/supabase-js'
import { securityLogger } from './security'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Validate environment variables format
if (!supabaseUrl.startsWith('https://')) {
  securityLogger.log('INVALID_SUPABASE_URL', { url: supabaseUrl })
  throw new Error('Supabase URL must use HTTPS')
}

if (!supabaseAnonKey.startsWith('eyJ')) {
  securityLogger.log('INVALID_SUPABASE_KEY_FORMAT')
  throw new Error('Invalid Supabase anon key format')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce', // More secure than implicit flow
  },
  global: {
    headers: {
      'X-Client-Info': 'tn-nillam-web',
    },
  },
})

// Log auth state changes for security monitoring
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_IN') {
    securityLogger.log('USER_SIGNED_IN', { userId: session?.user?.id })
  } else if (event === 'SIGNED_OUT') {
    securityLogger.log('USER_SIGNED_OUT')
  } else if (event === 'TOKEN_REFRESHED') {
    securityLogger.log('TOKEN_REFRESHED')
  } else if (event === 'USER_UPDATED') {
    securityLogger.log('USER_UPDATED', { userId: session?.user?.id })
  } else if (event === 'PASSWORD_RECOVERY') {
    securityLogger.log('PASSWORD_RECOVERY_INITIATED')
  }
})
