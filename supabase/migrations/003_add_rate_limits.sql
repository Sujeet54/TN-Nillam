-- =====================================================
-- TN NILLAM - Migration 003: Rate Limits + Cleanup
-- Run this ONLY if you already ran old 001 + 002
-- This adds the missing rate_limits table and functions
-- =====================================================

-- =====================================================
-- 1. RATE LIMITS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  ip_address TEXT,
  action TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_user_action ON rate_limits(user_id, action, created_at);
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_action ON rate_limits(ip_address, action, created_at);

-- =====================================================
-- 2. RATE LIMIT FUNCTIONS
-- =====================================================

CREATE OR REPLACE FUNCTION check_rate_limit(
  p_user_id UUID,
  p_action TEXT,
  p_max_requests INTEGER DEFAULT 10,
  p_window_minutes INTEGER DEFAULT 5
)
RETURNS BOOLEAN AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM rate_limits
  WHERE user_id = p_user_id
    AND action = p_action
    AND created_at > now() - (p_window_minutes || ' minutes')::INTERVAL;

  IF v_count >= p_max_requests THEN
    RETURN FALSE;
  END IF;

  INSERT INTO rate_limits (user_id, action) VALUES (p_user_id, p_action);
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION cleanup_rate_limits()
RETURNS void AS $$
BEGIN
  DELETE FROM rate_limits WHERE created_at < now() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 3. RLS FOR RATE LIMITS
-- =====================================================

ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view rate limits" ON rate_limits;
DROP POLICY IF EXISTS "System can insert rate limits" ON rate_limits;

CREATE POLICY "Admins can view rate limits"
  ON rate_limits FOR SELECT
  USING ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY "System can insert rate limits"
  ON rate_limits FOR INSERT
  WITH CHECK (true);

-- =====================================================
-- 4. ENSURE JWT SYNC FUNCTIONS EXIST
-- (Safe to re-run — uses CREATE OR REPLACE)
-- =====================================================

CREATE OR REPLACE FUNCTION public.sync_user_role_to_jwt(user_id UUID, new_role TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE auth.users
  SET raw_user_meta_data = jsonb_set(
    COALESCE(raw_user_meta_data, '{}'::jsonb),
    '{role}',
    to_jsonb(new_role)
  )
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.sync_role_to_jwt_on_update()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    PERFORM public.sync_user_role_to_jwt(NEW.id, NEW.role::TEXT);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Only create trigger if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_sync_role_to_jwt') THEN
    CREATE TRIGGER trg_sync_role_to_jwt
      AFTER UPDATE OF role ON profiles
      FOR EACH ROW
      EXECUTE FUNCTION public.sync_role_to_jwt_on_update();
  END IF;
END $$;

-- =====================================================
-- 5. ENSURE is_admin() EXISTS (JWT-based)
-- =====================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT (auth.jwt() ->> 'role') = 'admin';
$$ LANGUAGE sql STABLE;

-- =====================================================
-- 6. SYNC EXISTING USERS TO JWT (safe to re-run)
-- =====================================================

DO $$
DECLARE
  user_record RECORD;
BEGIN
  FOR user_record IN SELECT id, role FROM profiles
  LOOP
    UPDATE auth.users
    SET raw_user_meta_data = jsonb_set(
      COALESCE(raw_user_meta_data, '{}'::jsonb),
      '{role}',
      to_jsonb(user_record.role::TEXT)
    )
    WHERE id = user_record.id;
  END LOOP;
END $$;

-- =====================================================
-- MIGRATION 003 COMPLETE
-- =====================================================
