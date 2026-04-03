-- =====================================================
-- TN NILLAM - RLS FIX: Custom JWT Claims Approach
-- Run this in Supabase SQL Editor (replaces old policies)
-- =====================================================

-- =====================================================
-- STEP 1: Create a function to sync role to JWT claims
-- This runs automatically on signup and role changes
-- =====================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the user's JWT claims to include their role
  UPDATE auth.users
  SET raw_user_meta_data = jsonb_build_object(
    'role', 'buyer',
    'full_name', COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'avatar_url', COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  )
  WHERE id = NEW.id;

  -- Also create the profile record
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

-- =====================================================
-- STEP 2: Create a function to update JWT claims when role changes
-- Call this whenever a user's role is changed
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

-- =====================================================
-- STEP 3: Create a trigger to auto-sync role changes to JWT
-- This fires whenever profiles.role is updated
-- =====================================================

CREATE OR REPLACE FUNCTION public.sync_role_to_jwt_on_update()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    PERFORM public.sync_user_role_to_jwt(NEW.id, NEW.role::TEXT);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trg_sync_role_to_jwt ON profiles;

CREATE TRIGGER trg_sync_role_to_jwt
  AFTER UPDATE OF role ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_role_to_jwt_on_update();

-- =====================================================
-- STEP 4: Create the is_admin() function using JWT claims
-- This reads from the JWT token, NOT the database
-- No recursion possible because no table is queried
-- =====================================================

-- Drop the old function if it exists
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT (auth.jwt() ->> 'role') = 'admin';
$$ LANGUAGE sql STABLE;

-- =====================================================
-- STEP 5: Drop ALL existing RLS policies
-- =====================================================

-- profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Public can view basic profile info" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;

-- properties
DROP POLICY IF EXISTS "Anyone can view approved properties" ON properties;
DROP POLICY IF EXISTS "Sellers can view own properties" ON properties;
DROP POLICY IF EXISTS "Sellers can create properties" ON properties;
DROP POLICY IF EXISTS "Sellers can update own pending properties" ON properties;
DROP POLICY IF EXISTS "Admins can view all properties" ON properties;
DROP POLICY IF EXISTS "Admins can update any property" ON properties;

-- property_images
DROP POLICY IF EXISTS "Anyone can view images of approved properties" ON property_images;
DROP POLICY IF EXISTS "Sellers can view own property images" ON property_images;
DROP POLICY IF EXISTS "Sellers can insert own property images" ON property_images;
DROP POLICY IF EXISTS "Sellers can delete own pending property images" ON property_images;
DROP POLICY IF EXISTS "Admins can view all images" ON property_images;
DROP POLICY IF EXISTS "Admins can delete any image" ON property_images;

-- property_documents
DROP POLICY IF EXISTS "Sellers can view own property documents" ON property_documents;
DROP POLICY IF EXISTS "Sellers can insert own property documents" ON property_documents;
DROP POLICY IF EXISTS "Sellers can delete own pending property documents" ON property_documents;
DROP POLICY IF EXISTS "Admins can view all documents" ON property_documents;
DROP POLICY IF EXISTS "Admins can delete any document" ON property_documents;

-- property_amenities
DROP POLICY IF EXISTS "Anyone can view amenities" ON property_amenities;
DROP POLICY IF EXISTS "Admins can manage amenities" ON property_amenities;

-- inquiries
DROP POLICY IF EXISTS "Buyers can view own inquiries" ON inquiries;
DROP POLICY IF EXISTS "Buyers can create inquiries" ON inquiries;
DROP POLICY IF EXISTS "Sellers can view inquiries for their properties" ON inquiries;
DROP POLICY IF EXISTS "Sellers can update inquiry status" ON inquiries;
DROP POLICY IF EXISTS "Admins can view all inquiries" ON inquiries;
DROP POLICY IF EXISTS "Admins can update any inquiry" ON inquiries;

-- whatsapp_listings
DROP POLICY IF EXISTS "Admins can view whatsapp listings" ON whatsapp_listings;
DROP POLICY IF EXISTS "Admins can insert whatsapp listings" ON whatsapp_listings;
DROP POLICY IF EXISTS "Admins can update whatsapp listings" ON whatsapp_listings;

-- admin_logs
DROP POLICY IF EXISTS "Admins can view admin logs" ON admin_logs;
DROP POLICY IF EXISTS "Admins can create admin logs" ON admin_logs;

-- =====================================================
-- STEP 6: Recreate ALL RLS policies using JWT-based is_admin()
-- =====================================================

-- profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Public can view basic profile info" ON profiles FOR SELECT USING (true);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (is_admin());
CREATE POLICY "Admins can update any profile" ON profiles FOR UPDATE USING (is_admin());

-- properties
CREATE POLICY "Anyone can view approved properties" ON properties FOR SELECT USING (status = 'approved');
CREATE POLICY "Sellers can view own properties" ON properties FOR SELECT USING (seller_id = auth.uid());
CREATE POLICY "Sellers can create properties" ON properties FOR INSERT WITH CHECK (seller_id = auth.uid() AND status = 'pending');
CREATE POLICY "Sellers can update own pending properties" ON properties FOR UPDATE USING (seller_id = auth.uid() AND status = 'pending') WITH CHECK (seller_id = auth.uid() AND status = 'pending');
CREATE POLICY "Admins can view all properties" ON properties FOR SELECT USING (is_admin());
CREATE POLICY "Admins can update any property" ON properties FOR UPDATE USING (is_admin());

-- property_images
CREATE POLICY "Anyone can view images of approved properties" ON property_images FOR SELECT USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.status = 'approved'));
CREATE POLICY "Sellers can view own property images" ON property_images FOR SELECT USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid()));
CREATE POLICY "Sellers can insert own property images" ON property_images FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid()));
CREATE POLICY "Sellers can delete own pending property images" ON property_images FOR DELETE USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid() AND p.status = 'pending'));
CREATE POLICY "Admins can view all images" ON property_images FOR SELECT USING (is_admin());
CREATE POLICY "Admins can delete any image" ON property_images FOR DELETE USING (is_admin());

-- property_documents
CREATE POLICY "Sellers can view own property documents" ON property_documents FOR SELECT USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid()));
CREATE POLICY "Sellers can insert own property documents" ON property_documents FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid()));
CREATE POLICY "Sellers can delete own pending property documents" ON property_documents FOR DELETE USING (EXISTS (SELECT 1 FROM properties p WHERE p.id = property_id AND p.seller_id = auth.uid() AND p.status = 'pending'));
CREATE POLICY "Admins can view all documents" ON property_documents FOR SELECT USING (is_admin());
CREATE POLICY "Admins can delete any document" ON property_documents FOR DELETE USING (is_admin());

-- property_amenities
CREATE POLICY "Anyone can view amenities" ON property_amenities FOR SELECT USING (true);
CREATE POLICY "Admins can manage amenities" ON property_amenities FOR ALL USING (is_admin());

-- inquiries
CREATE POLICY "Buyers can view own inquiries" ON inquiries FOR SELECT USING (buyer_id = auth.uid());
CREATE POLICY "Buyers can create inquiries" ON inquiries FOR INSERT WITH CHECK (buyer_id = auth.uid());
CREATE POLICY "Sellers can view inquiries for their properties" ON inquiries FOR SELECT USING (seller_id = auth.uid());
CREATE POLICY "Sellers can update inquiry status" ON inquiries FOR UPDATE USING (seller_id = auth.uid()) WITH CHECK (seller_id = auth.uid());
CREATE POLICY "Admins can view all inquiries" ON inquiries FOR SELECT USING (is_admin());
CREATE POLICY "Admins can update any inquiry" ON inquiries FOR UPDATE USING (is_admin());

-- whatsapp_listings
CREATE POLICY "Admins can view whatsapp listings" ON whatsapp_listings FOR SELECT USING (is_admin());
CREATE POLICY "Admins can insert whatsapp listings" ON whatsapp_listings FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admins can update whatsapp listings" ON whatsapp_listings FOR UPDATE USING (is_admin());

-- admin_logs
CREATE POLICY "Admins can view admin logs" ON admin_logs FOR SELECT USING (is_admin());
CREATE POLICY "Admins can create admin logs" ON admin_logs FOR INSERT WITH CHECK (is_admin());

-- =====================================================
-- STEP 7: Sync existing users' roles to JWT claims
-- Run this once to fix any existing users
-- =====================================================

-- Update all existing users to have their role in JWT claims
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
-- DONE. All policies now use JWT claims — zero recursion.
-- =====================================================
