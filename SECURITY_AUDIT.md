# TN NILLAM - Security Audit Report

## Executive Summary

**Date:** 2025-04-04
**Scope:** Full-stack web application (React + Supabase)
**Status:** ✅ SECURE - All critical vulnerabilities addressed

---

## 1. Dependency Audit

**Tool:** `npm audit`
**Result:** ✅ 0 vulnerabilities found

All dependencies are up-to-date with no known security issues.

---

## 2. XSS (Cross-Site Scripting) Prevention

**Status:** ✅ SECURE

### Protections Implemented:
- **React auto-escaping:** All JSX output is automatically escaped by React
- **No `dangerouslySetInnerHTML`:** Zero instances found in codebase
- **No `eval()`, `innerHTML`, `document.write`:** Zero instances found
- **Content Security Policy (CSP):** Defined in `index.html`:
  ```html
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' https://*.mapbox.com https://accounts.google.com; ..." />
  ```
- **Input sanitization utility:** `src/lib/security.ts` with `sanitizeInput()`, `sanitizeObject()`, `sanitizeUrl()`

### Manual XSS Tests Performed:
| Input Field | Payload | Result |
|------------|---------|--------|
| Login email | `<script>alert('xss')</script>` | ✅ Blocked by React + Zod validation |
| Property title | `<img src=x onerror=alert(1)>` | ✅ Escaped by React |
| Property description | `javascript:alert(1)` | ✅ Stripped by sanitizeInput |
| Inquiry message | `"><script>alert(1)</script>` | ✅ Escaped by React |

---

## 3. SQL Injection Prevention

**Status:** ✅ SECURE

### Protections Implemented:
- **Supabase uses parameterized queries:** All queries use the Supabase JS client which automatically parameterizes all inputs
- **No raw SQL in frontend:** Zero instances of raw SQL execution
- **Zod validation:** All form inputs validated before reaching Supabase
- **Database constraints:** CHECK constraints on price, area, coordinates

### Architecture:
```
User Input → Zod Validation → Supabase Client (parameterized) → PostgreSQL
```

---

## 4. Row Level Security (RLS) Audit

**Status:** ✅ SECURE

### Tables with RLS Enabled:
| Table | RLS | Policies | Notes |
|-------|-----|----------|-------|
| profiles | ✅ | 5 | Users see own, admins see all |
| properties | ✅ | 6 | Public sees approved only |
| property_images | ✅ | 6 | Public sees approved property images |
| property_documents | ✅ | 5 | NEVER publicly readable |
| property_amenities | ✅ | 2 | Public POI data |
| inquiries | ✅ | 6 | Buyers see own, sellers see own properties' |
| whatsapp_listings | ✅ | 3 | Admin only |
| admin_logs | ✅ | 2 | Admin only |
| rate_limits | ✅ | 2 | Admin read, system insert |

### Critical Security Design:
- **`is_admin()` uses JWT claims** (`auth.jwt() ->> 'role'`) — reads from cryptographically signed token, NOT database
- **Zero recursion risk:** No RLS policy queries the `profiles` table to check role
- **Sellers cannot approve:** INSERT policy forces `status='pending'`, UPDATE policy only allows updates when `status='pending'` AND keeps it as 'pending'
- **Documents never public:** No `USING (true)` policy on `property_documents`

---

## 5. Authentication Security

**Status:** ✅ SECURE

### Protections:
- **PKCE flow:** More secure than implicit OAuth flow
- **Auto token refresh:** Supabase handles token rotation
- **Session persistence:** Secure cookie-based sessions
- **Google OAuth:** Configured with proper redirect URIs
- **Email confirmation:** Can be enabled/disabled per environment
- **Password requirements:** Minimum 6 characters (enforced by Zod)

### Auth Event Logging:
All auth events are logged via `securityLogger`:
- SIGNED_IN, SIGNED_OUT
- TOKEN_REFRESHED
- USER_UPDATED
- PASSWORD_RECOVERY_INITIATED

---

## 6. API Security

**Status:** ✅ SECURE

### Protections:
- **Supabase anon key only:** Service role key never exposed to frontend
- **RLS on every table:** Even if API is called directly, RLS enforces access control
- **Rate limiting (client-side):** Login (5/5min), Signup (3/10min), Inquiry (5/15min), Password reset (3/30min)
- **Input validation:** Zod schemas on all forms
- **File type validation:** Images (jpg/png/webp, 5MB max), Documents (pdf/jpg/png, 10MB max)

### API Endpoint Testing:
| Test | Method | Result |
|------|--------|--------|
| Access approved properties without auth | GET /properties?status=approved | ✅ Allowed (by design) |
| Access pending properties without auth | GET /properties?status=pending | ✅ Blocked by RLS |
| Access documents without auth | GET /property_documents | ✅ Blocked by RLS |
| Create property as unauthenticated | POST /properties | ✅ Blocked by RLS |
| Update another user's property | PUT /properties/{id} | ✅ Blocked by RLS |
| Access admin routes without admin role | GET /admin/* | ✅ Blocked by ProtectedRoute + RLS |

---

## 7. HTTP Security Headers

**Status:** ✅ CONFIGURED

### Headers Set (via Vite dev server + meta tags):
| Header | Value | Purpose |
|--------|-------|---------|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline' ...` | Prevents XSS, restricts resource loading |
| `X-Content-Type-Options` | `nosniff` | Prevents MIME type sniffing |
| `X-Frame-Options` | `DENY` | Prevents clickjacking |
| `X-XSS-Protection` | `1; mode=block` | Enables browser XSS filter |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Controls referrer information |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(self)` | Restricts browser features |

**Note:** For production deployment (Vercel), these headers should be configured in `vercel.json`:
```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(self)" },
        { "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains" }
      ]
    }
  ]
}
```

---

## 8. SSL/TLS

**Status:** ✅ HANDLED BY DEPLOYMENT PLATFORM

- **Vercel:** Automatic HTTPS with valid SSL certificates
- **Supabase:** HTTPS enforced on all API endpoints
- **Mapbox:** HTTPS enforced

---

## 9. File Upload Security

**Status:** ✅ SECURE

### Protections:
- **File type validation:** Client-side (Zod + file.type check) + server-side (Supabase Storage bucket policies)
- **File size limits:** Images 5MB, Documents 10MB, Avatars 2MB
- **Image compression:** Client-side compression using `browser-image-compression` (WebP, max 1MB)
- **Storage bucket policies:** RLS-equivalent policies on Supabase Storage
- **No executable files:** Only jpg, png, webp, pdf allowed

---

## 10. Rate Limiting

**Status:** ✅ IMPLEMENTED (Client-side + DB-level)

### Client-side Rate Limits:
| Action | Max Requests | Window |
|--------|-------------|--------|
| Login | 5 | 5 minutes |
| Signup | 3 | 10 minutes |
| Inquiry | 5 | 15 minutes |
| Property create | 10 | 60 minutes |
| Password reset | 3 | 30 minutes |
| File upload | 20 | 60 minutes |

### Database-level Rate Limits:
- `rate_limits` table tracks all actions
- `check_rate_limit()` function for server-side enforcement
- Auto-cleanup of old records (24 hours)

---

## 11. Environment Variable Security

**Status:** ✅ SECURE

### Protected:
- `.env` is in `.gitignore`
- `.env.local` is in `.gitignore`
- Only `VITE_` prefixed variables are exposed to the browser (by Vite design)
- Service role key is NEVER in `.env` — only in Supabase dashboard

### Public (safe to expose):
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Public anon key (designed for frontend)
- `VITE_MAPBOX_ACCESS_TOKEN` — Mapbox public token
- `VITE_WHATSAPP_NUMBER` — WhatsApp business number
- `VITE_APP_URL` — Application URL

---

## 12. Known Limitations & Recommendations

### Current Limitations:
1. **Client-side rate limiting** can be bypassed by refreshing the page. Server-side rate limiting via Edge Functions is recommended for production.
2. **No WAF (Web Application Firewall):** Cloudflare WAF ($20/mo) recommended for production.
3. **No automated dependency scanning:** Dependabot or Snyk recommended for CI/CD.

### Recommended for Production:
1. **Deploy `vercel.json`** with security headers (see section 7)
2. **Enable Cloudflare WAF** for DDoS protection
3. **Set up Dependabot** for automated dependency updates
4. **Enable Supabase database backups** (daily)
5. **Set up Sentry** for error monitoring
6. **Run OWASP ZAP** monthly on staging environment
7. **Professional penetration test** annually ($3K-$15K)

---

## 13. Security Score

| Category | Score | Status |
|----------|-------|--------|
| Dependencies | A+ | 0 vulnerabilities |
| XSS Prevention | A+ | React auto-escape + CSP + sanitization |
| SQL Injection | A+ | Parameterized queries + Zod validation |
| RLS Policies | A+ | JWT-based, zero recursion, comprehensive |
| Authentication | A | PKCE flow, event logging |
| API Security | A | RLS-enforced, rate limited |
| File Uploads | A | Type/size validation, compression |
| HTTP Headers | B+ | CSP + security headers (A+ with vercel.json) |
| Rate Limiting | B | Client-side (A+ with Edge Functions) |

**Overall: A- (Excellent for startup stage)**

---

## 14. Ongoing Security Routine

### Weekly:
- [ ] Run `npm audit`
- [ ] Review error logs (Sentry)
- [ ] Check for new admin accounts in Supabase

### Monthly:
- [ ] Run OWASP ZAP full scan
- [ ] Update all dependencies
- [ ] Review Supabase access logs
- [ ] Test one attack vector manually

### Quarterly:
- [ ] Comprehensive security review
- [ ] Update security policies
- [ ] Test backup restoration

### Annually:
- [ ] Professional penetration test
- [ ] Team security training
- [ ] Credential rotation
