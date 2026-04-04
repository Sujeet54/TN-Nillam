const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

const DEFAULT_LIMITS: Record<string, RateLimitConfig> = {
  login: { maxRequests: 5, windowMs: 5 * 60 * 1000 },
  signup: { maxRequests: 3, windowMs: 10 * 60 * 1000 },
  inquiry: { maxRequests: 5, windowMs: 15 * 60 * 1000 },
  property_create: { maxRequests: 10, windowMs: 60 * 60 * 1000 },
  password_reset: { maxRequests: 3, windowMs: 30 * 60 * 1000 },
  upload: { maxRequests: 20, windowMs: 60 * 60 * 1000 },
}

export const rateLimiter = {
  check(action: string, identifier: string = 'default'): boolean {
    const config = DEFAULT_LIMITS[action]
    if (!config) return true

    const key = `${action}:${identifier}`
    const now = Date.now()
    const entry = rateLimitStore.get(key)

    if (!entry || now > entry.resetTime) {
      rateLimitStore.set(key, { count: 1, resetTime: now + config.windowMs })
      return true
    }

    if (entry.count >= config.maxRequests) {
      return false
    }

    entry.count++
    return true
  },

  getRemaining(action: string, identifier: string = 'default'): { remaining: number; resetIn: number } {
    const config = DEFAULT_LIMITS[action]
    if (!config) return { remaining: Infinity, resetIn: 0 }

    const key = `${action}:${identifier}`
    const entry = rateLimitStore.get(key)
    const now = Date.now()

    if (!entry || now > entry.resetTime) {
      return { remaining: config.maxRequests, resetIn: config.windowMs }
    }

    return {
      remaining: Math.max(0, config.maxRequests - entry.count),
      resetIn: entry.resetTime - now,
    }
  },

  reset(action: string, identifier: string = 'default'): void {
    const key = `${action}:${identifier}`
    rateLimitStore.delete(key)
  },

  clear(): void {
    rateLimitStore.clear()
  },
}

export function useRateLimit(action: string) {
  return {
    check: (identifier?: string) => rateLimiter.check(action, identifier),
    getRemaining: (identifier?: string) => rateLimiter.getRemaining(action, identifier),
  }
}
