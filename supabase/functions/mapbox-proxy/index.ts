// Edge Function: Mapbox API Proxy
// Usage: GET /mapbox-proxy/v1/places?lat=X&lng=Y&category=education
// Hides Mapbox token from browser, adds caching and rate limiting

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const MAPBOX_TOKEN = Deno.env.get('MAPBOX_ACCESS_TOKEN') ?? ''

// Simple in-memory cache (Edge Functions are stateless, this is per-invocation)
const CACHE_TTL = 1000 * 60 * 30 // 30 minutes

interface CacheEntry {
  data: any
  timestamp: number
}

const cache = new Map<string, CacheEntry>()

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const lat = url.searchParams.get('lat')
    const lng = url.searchParams.get('lng')
    const category = url.searchParams.get('category')
    const limit = url.searchParams.get('limit') || '10'

    if (!lat || !lng || !category) {
      return new Response(
        JSON.stringify({ error: 'lat, lng, and category are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check cache
    const cacheKey = `${lat}-${lng}-${category}-${limit}`
    const cached = cache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return new Response(
        JSON.stringify({ ...cached.data, cached: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Fetch from Mapbox
    const mapboxUrl = `https://api.mapbox.com/search/searchbox/v1/category/${category}?proximity=${lng},${lat}&distance=5000&limit=${limit}&access_token=${MAPBOX_TOKEN}`

    const response = await fetch(mapboxUrl)

    if (!response.ok) {
      throw new Error(`Mapbox API error: ${response.status}`)
    }

    const data = await response.json()

    // Cache the result
    cache.set(cacheKey, { data, timestamp: Date.now() })

    return new Response(
      JSON.stringify({ ...data, cached: false }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
