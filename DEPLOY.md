# TN NILLAM - Deployment Instructions

## 1. Database Migration

### If starting fresh (no data):
```sql
-- Run in Supabase SQL Editor:
-- supabase/migrations/001_initial_schema.sql
```

### If you already ran old 001 + 002:
```sql
-- Run ONLY this in Supabase SQL Editor:
-- supabase/migrations/003_add_rate_limits.sql
```

### If you need to fix RLS only:
```sql
-- Run this in Supabase SQL Editor:
-- supabase/migrations/002_fix_rls_jwt_claims.sql
```

## 2. Supabase Dashboard Settings

1. **Authentication → Providers → Email**: Toggle "Confirm email" OFF
2. **Authentication → Providers → Google**: Ensure Client ID and Secret are set
3. **Storage**: Verify buckets exist (property-images, property-documents, avatars)

## 3. Bootstrap First Admin

1. Sign up on the app (Google or Email)
2. Go to Supabase → SQL Editor
3. Find your user ID: `SELECT id, full_name, role FROM profiles;`
4. Run: `UPDATE profiles SET role = 'admin' WHERE id = 'YOUR-UUID';`
5. Log out and log back in

## 4. Deploy Edge Functions

### Install Supabase CLI:
```bash
# macOS
brew install supabase/tap/supabase

# Linux
curl -fsSL https://cli.supabase.com/install.sh | sh

# Windows
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase
```

### Login and Deploy:
```bash
supabase login
supabase link --project-ref jrxhvqzhsyqoobixrhkg

# Set secrets
supabase secrets set --env-file supabase/functions/.env

# Deploy all functions
supabase functions deploy rate-limiter
supabase functions deploy mapbox-proxy
supabase functions deploy whatsapp-webhook
```

### Edge Functions .env file:
Create `supabase/functions/.env` with:
```
SUPABASE_URL=https://jrxhvqzhsyqoobixrhkg.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your_service_role_key>
MAPBOX_ACCESS_TOKEN=pk.<your_mapbox_token>
WHATSAPP_VERIFY_TOKEN=<your_verify_token>
WHATSAPP_TOKEN=<your_whatsapp_api_token>
WHATSAPP_PHONE_NUMBER_ID=<your_phone_number_id>
```

## 5. Deploy Frontend (Vercel)

1. Push code to GitHub
2. Connect repo to Vercel
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_MAPBOX_ACCESS_TOKEN`
   - `VITE_WHATSAPP_NUMBER`
   - `VITE_APP_URL`
4. Deploy

## 6. WhatsApp Business API Setup

1. Go to https://developers.facebook.com
2. Create app → Business type
3. Add WhatsApp product
4. Get Phone Number ID and Access Token
5. Set webhook URL to: `https://<project-ref>.functions.supabase.co/whatsapp-webhook`
6. Set verify token (match WHATSAPP_VERIFY_TOKEN in secrets)
7. Subscribe to messages webhook event
