-- =====================================================
-- TN NILLAM - Complete Database Schema
-- Migration: 001_initial_schema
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

-- Profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role user_role NOT NULL DEFAULT 'buyer',
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Properties table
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

-- Property images table (max 4 per property enforced by trigger)
CREATE TABLE property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Property documents table (max 5 per property enforced by trigger)
CREATE TABLE property_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  document_type TEXT NOT NULL,
  document_url TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Property amenities table
CREATE TABLE property_amenities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE NOT NULL,
  amenity_type TEXT NOT NULL,
  amenity_name TEXT DEFAULT '',
  distance_meters INTEGER DEFAULT 0,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION
);

-- Inquiries table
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

-- WhatsApp listings table
CREATE TABLE whatsapp_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_number TEXT NOT NULL,
  raw_message TEXT NOT NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  status whatsapp_status NOT NULL DEFAULT 'received',
  notes TEXT DEFAULT '',
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Admin logs table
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

-- Auto-update updated_at on properties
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

-- Enforce max 4 images per property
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

-- Enforce max 5 documents per property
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

-- Auto-create profile on new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, avatar_url)
  VALUES (
    NEW.id,
    'buyer',
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =====================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- ---- profiles ----
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Public can view basic profile info"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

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
  WITH CHECK (
    seller_id = auth.uid()
    AND status = 'pending'
  );

CREATE POLICY "Sellers can update own pending properties"
  ON properties FOR UPDATE
  USING (seller_id = auth.uid() AND status = 'pending')
  WITH CHECK (seller_id = auth.uid() AND status = 'pending');

CREATE POLICY "Admins can view all properties"
  ON properties FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "Admins can update any property"
  ON properties FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ---- property_images ----
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view images of approved properties"
  ON property_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_id AND p.status = 'approved'
    )
  );

CREATE POLICY "Sellers can view own property images"
  ON property_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_id AND p.seller_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can insert own property images"
  ON property_images FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_id AND p.seller_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can delete own pending property images"
  ON property_images FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_id AND p.seller_id = auth.uid() AND p.status = 'pending'
    )
  );

CREATE POLICY "Admins can view all images"
  ON property_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete any image"
  ON property_images FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ---- property_documents ----
ALTER TABLE property_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers can view own property documents"
  ON property_documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_id AND p.seller_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can insert own property documents"
  ON property_documents FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_id AND p.seller_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can delete own pending property documents"
  ON property_documents FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_id AND p.seller_id = auth.uid() AND p.status = 'pending'
    )
  );

CREATE POLICY "Admins can view all documents"
  ON property_documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "Admins can delete any document"
  ON property_documents FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ---- property_amenities ----
ALTER TABLE property_amenities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view amenities"
  ON property_amenities FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage amenities"
  ON property_amenities FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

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
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "Admins can update any inquiry"
  ON inquiries FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ---- whatsapp_listings ----
ALTER TABLE whatsapp_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view whatsapp listings"
  ON whatsapp_listings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert whatsapp listings"
  ON whatsapp_listings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "Admins can update whatsapp listings"
  ON whatsapp_listings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- ---- admin_logs ----
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view admin logs"
  ON admin_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "Admins can create admin logs"
  ON admin_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- =====================================================
-- 6. STORAGE BUCKETS (via SQL)
-- =====================================================

INSERT INTO storage.buckets (id, name, public) VALUES ('property-images', 'property-images', true);
INSERT INTO storage.buckets (id, name, public) VALUES ('property-documents', 'property-documents', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

-- Storage policies for property-images
CREATE POLICY "Anyone can view property images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'property-images');

CREATE POLICY "Authenticated users can upload property images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'property-images'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update own property images"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'property-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own property images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'property-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policies for property-documents
CREATE POLICY "Admins can view property documents"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'property-documents'
    AND EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "Authenticated users can upload property documents"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'property-documents'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users can delete own property documents"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'property-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Storage policies for avatars
CREATE POLICY "Anyone can view avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users can upload avatars"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- =====================================================
-- MIGRATION COMPLETE
-- =====================================================
