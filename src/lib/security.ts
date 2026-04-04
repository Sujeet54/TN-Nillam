/**
 * Security Utilities - Input Sanitization & Validation
 * Prevents XSS, SQL injection, and malicious input
 */

// Strip all HTML tags and dangerous characters
export function sanitizeInput(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .replace(/data:/gi, '')
    .replace(/vbscript:/gi, '')
    .trim()
}

// Sanitize all string values in an object
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const sanitized = { ...obj }
  for (const key in sanitized) {
    if (typeof sanitized[key] === 'string') {
      sanitized[key] = sanitizeInput(sanitized[key] as string) as unknown as T[typeof key]
    }
  }
  return sanitized
}

// Validate and sanitize URLs (prevent javascript: and data: URIs)
export function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url)
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return ''
    }
    return url
  } catch {
    return ''
  }
}

// Validate phone number (Indian format)
export function validatePhone(phone: string): boolean {
  return /^(\+91[\s]?)?[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))
}

// Validate email format
export function validateEmail(email: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)
}

// Validate file type (images only)
export function validateImageFile(file: File): boolean {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  const maxSize = 5 * 1024 * 1024 // 5MB
  return allowedTypes.includes(file.type) && file.size <= maxSize
}

// Validate document file type
export function validateDocumentFile(file: File): boolean {
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png']
  const maxSize = 10 * 1024 * 1024 // 10MB
  return allowedTypes.includes(file.type) && file.size <= maxSize
}

// Rate limit tracker (client-side backup)
class RateLimitTracker {
  private store = new Map<string, { count: number; resetTime: number }>()

  check(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now()
    const entry = this.store.get(key)

    if (!entry || now > entry.resetTime) {
      this.store.set(key, { count: 1, resetTime: now + windowMs })
      return true
    }

    if (entry.count >= maxRequests) {
      return false
    }

    entry.count++
    return true
  }

  reset(key: string): void {
    this.store.delete(key)
  }
}

export const rateLimit = new RateLimitTracker()

// Security event logger
export const securityLogger = {
  log(event: string, details?: Record<string, unknown>): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      event,
      details,
      userAgent: navigator.userAgent,
    }
    console.warn('[SECURITY]', JSON.stringify(logEntry))
    // In production, send to monitoring service
  },
}
