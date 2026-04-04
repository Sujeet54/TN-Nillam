// Edge Function: Rate Limiter
// Usage: POST /rate-limiter/v1/check
// Body: { userId: string, action: string }
// Returns: { allowed: boolean, remaining: number, resetIn: number }

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface RateLimitConfig {
  maxRequests: number
  windowMinutes: number
}

const LIMITS: Record<string, RateLimitConfig> = {
  login: { maxRequests: 5, windowMinutes: 5 },
  signup: { maxRequests: 3, windowMinutes: 10 },
  inquiry: { maxRequests: 5, windowMinutes: 15 },
  property_create: { maxRequests: 10, windowMinutes: 60 },
  password_reset: { maxRequests: 3, windowMinutes: 30 },
  upload: { maxRequests: 20, windowMinutes: 60 },
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { userId, action } = await req.json()

    if (!userId || !action) {
      return new Response(
        JSON.stringify({ error: 'userId and action are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const config = LIMITS[action]
    if (!config) {
      return new Response(
        JSON.stringify({ error: `Unknown action: ${action}`, allowed: true }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get count of requests in window
    const { data: countData, error: countError } = await supabase
      .from('rate_limits')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('action', action)
      .gte('created_at', new Date(Date.now() - config.windowMinutes * 60 * 1000).toISOString())

    if (countError) throw countError

    const count = countData?.length ?? 0

    if (count >= config.maxRequests) {
      return new Response(
        JSON.stringify({
          allowed: false,
          remaining: 0,
          resetIn: config.windowMinutes * 60,
          message: `Rate limit exceeded for ${action}. Try again in ${config.windowMinutes} minutes.`,
        }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Record this request
    await supabase.from('rate_limits').insert({
      user_id: userId,
      action,
    })

    return new Response(
      JSON.stringify({
        allowed: true,
        remaining: config.maxRequests - count - 1,
        resetIn: config.windowMinutes * 60,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
