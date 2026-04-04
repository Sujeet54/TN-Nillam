-- =====================================================
-- TN NILLAM - Complete Database Schema (SECURE)
-- Migration: 001_initial_schema
-- Uses JWT Claims for role checks — ZERO recursion risk
-- =====================================================

-- =====================================================
-- 1. ENUMS
-- =====================================================

CREATE TYPE user_role AS ENUM ('admin', 'buyer', 'seller');
CREATE TYPE property_type AS ENUM ('commercial', 'residential', 'farm_land');
CREATE TYPE property_status AS ENUM ('pending', 'approved', 'rejected', 'sold');
CREATE TYPE inquiry_status AS ENUM ('new', 'contacted', 'resolved', 'closed');
CREATE TYPE whatsapp_status AS ENUM ('received', 'processing', 'listed', 'failed');

-- =====================================================
-- 2. TABLES
-- =====================================================

CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role user_role NOT NULL DEFAULT 'buyer',
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  property_type property_type NOT NULL,
  price NUMERIC(15,2) NOT NULL CHECK (price > 0 AND price < 10000000000),
  price_unit TEXT NOT NULL,
  area_value NUMERIC(15,2) NOT NULL CHECK (area_value > 0 AND area_value < 40468600),
  area_unit TEXT NOT NULL,
  shape TEXT DEFAULT '',
  facing_direction TEXT DEFAULT '',
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN 8.0 AND 13.5),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN 76.0 AND 80.5),
  address TEXT NOT NULL,
  district TEXT DEFAULT '',
  taluk TEXT DEFAULT '',
  village TEXT DEFAULT '',
  google_maps_link TEXT DEFAULT '',
  dtcp_number TEXT DEFAULT '',
  rera_number TEXT DEFAULT '',
  status property_status NOT NULL DEFAULT 'pending',
  rejection_reason TEXT DEFAULT '',
  verified_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE property_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  document_type TEXT NOT NULL,
  document_url TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE property_amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  amenity_type TEXT NOT NULL,
  amenity_name TEXT DEFAULT '',
  distance_meters INTEGER DEFAULT 0,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION
);

CREATE TABLE inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message TEXT DEFAULT '',
  contact_phone TEXT DEFAULT '',
  status inquiry_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_inquiry_buyer_property UNIQUE (buyer_id, property_id)
);

CREATE TABLE whatsapp_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_number TEXT NOT NULL,
  raw_message TEXT NOT NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  status whatsapp_status NOT NULL DEFAULT 'received',
  notes TEXT DEFAULT '',
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE admin_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id UUID,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 3. INDEXES
-- =====================================================

CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_seller ON properties(seller_id);
CREATE INDEX idx_properties_district ON properties(district);
CREATE INDEX idx_properties_lat_lng ON properties(latitude, longitude);
CREATE INDEX idx_property_images_property ON property_images(property_id);
CREATE INDEX idx_property_docs_property ON property_documents(property_id);
CREATE INDEX idx_property_amenities_property ON property_amenities(property_id);
CREATE INDEX idx_inquiries_property ON inquiries(property_id);
CREATE INDEX idx_inquiries_buyer ON inquiries(buyer_id);
CREATE INDEX idx_inquiries_seller ON inquiries(seller_id);
CREATE INDEX idx_inquiries_status ON inquiries(status);
CREATE INDEX idx_whatsapp_status ON whatsapp_listings(status);
CREATE INDEX idx_whatsapp_property ON whatsapp_listings(property_id);
CREATE UNIQUE INDEX idx_inquiry_unique ON inquiries(buyer_id, property_id);

-- =====================================================
-- 4. TRIGGERS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_properties_updated_at
  BEFORE UPDATE ON properties
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION check_image_limit()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM property_images WHERE property_id = NEW.property_id) >= 4 THEN
    RAISE EXCEPTION 'Maximum 4 images allowed per property';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_image_limit
  BEFORE INSERT ON property_images
  FOR EACH ROW EXECUTE FUNCTION check_image_limit();

CREATE OR REPLACE FUNCTION check_document_limit()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM property_documents WHERE property_id = NEW.property_id) >= 5 THEN
    RAISE EXCEPTION 'Maximum 5 documents allowed per property';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_document_limit
  BEFORE INSERT ON property_documents
  FOR EACH ROW EXECUTE FUNCTION check_document_limit();

-- =====================================================
-- 5. JWT CLAIMS SYNC (prevents RLS recursion)
-- =====================================================

-- Helper: sync role to JWT claims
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

-- Trigger: auto-sync role changes to JWT
CREATE OR REPLACE FUNCTION public.sync_role_to_jwt_on_update()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    PERFORM public.sync_user_role_to_jwt(NEW.id, NEW.role::TEXT);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_sync_role_to_jwt
  AFTER UPDATE OF role ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_role_to_jwt_on_update();

-- Auto-create profile + set JWT role on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Set role in JWT claims
  UPDATE auth.users
  SET raw_user_meta_data = jsonb_build_object(
    'role', 'buyer',
    'full_name', COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'avatar_url', COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  )
  WHERE id = NEW.id;

  -- Create profile
  INSERT INTO public.profiles (id, role, full_name, avatar_url)
  VALUES (
    NEW.id,
    'buyer',
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =====================================================
-- 6. RATE LIMITING
-- =====================================================

CREATE TABLE rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  ip_address TEXT,
  action TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_rate_limits_user_action ON rate_limits(user_id, action, created_at);
CREATE INDEX idx_rate_limits_ip_action ON rate_limits(ip_address, action, created_at);

-- Rate limit check function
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

-- Auto-cleanup old rate limit records (daily)
CREATE OR REPLACE FUNCTION cleanup_rate_limits()
RETURNS void AS $$
BEGIN
  DELETE FROM rate_limits WHERE created_at < now() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 7. ROW LEVEL SECURITY (JWT-based — ZERO recursion)
-- =====================================================

-- is_admin() reads from JWT token — NO database query, NO recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT (auth.jwt() ->> 'role') = 'admin';
$$ LANGUAGE sql STABLE;

-- ---- profiles ----
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Public can view basic profile info"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  USING (is_admin());

-- ---- properties ----
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved properties"
  ON properties FOR SELECT
  USING (status = 'approved');

CREATE POLICY "Sellers can view own properties"
  ON properties FOR SELECT
  USING (seller_id = auth.uid());

CREATE POLICY "Sellers can create properties"
  ON properties FOR INSERT
  WITH CHECK (seller_id = auth.uid() AND status = 'pending');

CREATE POLICY "Sellers can update own pending properties"
  ON properties FOR UPDATE
  USING (seller_id = auth.uid() AND status = 'pending')
  WITH CHECK (seller_id = auth.uid() AND status = 'pending');

CREATE POLICY "Admins can view all properties"
  ON properties FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update any property"
  ON properties FOR UPDATE
  USING (is_admin());

-- ---- property_images ----
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view images of approved properties"
  ON property_images FOR SELECT
  USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.status = 'approved'));

CREATE POLICY "Sellers can view own property images"
  ON property_images FOR SELECT
  USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid()));

CREATE POLICY "Sellers can insert own property images"
  ON property_images FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid()));

CREATE POLICY "Sellers can delete own pending property images"
  ON property_images FOR DELETE
  USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid() AND p.status = 'pending'));

CREATE POLICY "Admins can view all images"
  ON property_images FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can delete any image"
  ON property_images FOR DELETE
  USING (is_admin());

-- ---- property_documents ----
ALTER TABLE property_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers can view own property documents"
  ON property_documents FOR SELECT
  USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid()));

CREATE POLICY "Sellers can insert own property documents"
  ON property_documents FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid()));

CREATE POLICY "Sellers can delete own pending property documents"
  ON property_documents FOR DELETE
  USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid() AND p.status = 'pending'));

CREATE POLICY "Admins can view all documents"
  ON property_documents FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can delete any document"
  ON property_documents FOR DELETE
  USING (is_admin());

-- ---- property_amenities ----
ALTER TABLE property_amenities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view amenities"
  ON property_amenities FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage amenities"
  ON property_amenities FOR ALL
  USING (is_admin());

-- ---- inquiries ----
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Buyers can view own inquiries"
  ON inquiries FOR SELECT
  USING (buyer_id = auth.uid());

CREATE POLICY "Buyers can create inquiries"
  ON inquiries FOR INSERT
  WITH CHECK (buyer_id = auth.uid());

CREATE POLICY "Sellers can view inquiries for their properties"
  ON inquiries FOR SELECT
  USING (seller_id = auth.uid());

CREATE POLICY "Sellers can update inquiry status"
  ON inquiries FOR UPDATE
  USING (seller_id = auth.uid())
  WITH CHECK (seller_id = auth.uid());

CREATE POLICY "Admins can view all inquiries"
  ON inquiries FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update any inquiry"
  ON inquiries FOR UPDATE
  USING (is_admin());

-- ---- whatsapp_listings ----
ALTER TABLE whatsapp_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view whatsapp listings"
  ON whatsapp_listings FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can insert whatsapp listings"
  ON whatsapp_listings FOR INSERT
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update whatsapp listings"
  ON whatsapp_listings FOR UPDATE
  USING (is_admin());

-- ---- admin_logs ----
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view admin logs"
  ON admin_logs FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can create admin logs"
  ON admin_logs FOR INSERT
  WITH CHECK (is_admin());

-- ---- rate_limits ----
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view rate limits"
  ON rate_limits FOR SELECT
  USING (is_admin());

CREATE POLICY "System can insert rate limits"
  ON rate_limits FOR INSERT
  WITH CHECK (true);

-- =====================================================
-- 8. STORAGE BUCKETS
-- =====================================================

INSERT INTO storage.buckets (id, name, public) VALUES ('property-images', 'property-images', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('property-documents', 'property-documents', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

-- property-images
CREATE POLICY "Anyone can view property images"
  ON storage.objects FOR SELECT USING (bucket_id = 'property-images');
CREATE POLICY "Authenticated users can upload property images"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'property-images' AND auth.role() = 'authenticated');
CREATE POLICY "Users can update own property images"
  ON storage.objects FOR UPDATE USING (bucket_id = 'property-images' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own property images"
  ON storage.objects FOR DELETE USING (bucket_id = 'property-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- property-documents
CREATE POLICY "Admins can view property documents"
  ON storage.objects FOR SELECT USING (bucket_id = 'property-documents' AND is_admin());
CREATE POLICY "Authenticated users can upload property documents"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'property-documents' AND auth.role() = 'authenticated');
CREATE POLICY "Users can delete own property documents"
  ON storage.objects FOR DELETE USING (bucket_id = 'property-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- avatars
CREATE POLICY "Anyone can view avatars"
  ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Authenticated users can upload avatars"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');
CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- =====================================================
-- 9. SYNC EXISTING USERS (run once on migration)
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
-- MIGRATION COMPLETE
-- =====================================================
