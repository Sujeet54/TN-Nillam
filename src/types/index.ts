export interface UserProfile {
  id: string
  role: 'admin' | 'buyer' | 'seller'
  full_name: string
  phone: string
  avatar_url: string
  created_at: string
}

export interface Property {
  id: string
  seller_id: string
  title: string
  description: string
  property_type: 'commercial' | 'residential' | 'farm_land'
  price: number
  price_unit: string
  area_value: number
  area_unit: string
  shape: string
  facing_direction: string
  latitude: number
  longitude: number
  address: string
  district: string
  taluk: string
  village: string
  google_maps_link: string
  dtcp_number: string
  rera_number: string
  status: 'pending' | 'approved' | 'rejected' | 'sold'
  rejection_reason: string
  verified_by: string | null
  verified_at: string | null
  created_at: string
  updated_at: string
}

export interface PropertyImage {
  id: string
  property_id: string
  image_url: string
  is_primary: boolean
  created_at: string
}

export interface PropertyDocument {
  id: string
  property_id: string
  document_type: string
  document_url: string
  uploaded_at: string
}

export interface PropertyAmenity {
  id: string
  property_id: string
  amenity_type: string
  amenity_name: string
  distance_meters: number
  latitude: number | null
  longitude: number | null
}

export interface Inquiry {
  id: string
  property_id: string
  buyer_id: string
  seller_id: string
  message: string
  contact_phone: string
  status: 'new' | 'contacted' | 'resolved' | 'closed'
  created_at: string
}

export interface WhatsappListing {
  id: string
  whatsapp_number: string
  raw_message: string
  property_id: string | null
  status: 'received' | 'processing' | 'listed' | 'failed'
  notes: string
  received_at: string
}

export interface AdminLog {
  id: string
  admin_id: string
  action: string
  target_type: string
  target_id: string | null
  notes: string
  created_at: string
}

export interface PropertyWithImages extends Property {
  images: PropertyImage[]
  seller?: UserProfile
}

export interface PropertyWithDetails extends Property {
  images: PropertyImage[]
  documents: PropertyDocument[]
  amenities: PropertyAmenity[]
  seller?: UserProfile
}
