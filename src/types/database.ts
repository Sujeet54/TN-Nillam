export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'admin' | 'buyer' | 'seller'
export type PropertyType = 'commercial' | 'residential' | 'farm_land'
export type PropertyStatus = 'pending' | 'approved' | 'rejected' | 'sold'
export type InquiryStatus = 'new' | 'contacted' | 'resolved' | 'closed'
export type WhatsappStatus = 'received' | 'processing' | 'listed' | 'failed'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: UserRole
          full_name: string
          phone: string
          avatar_url: string
          created_at: string
        }
        Insert: {
          id: string
          role?: UserRole
          full_name?: string
          phone?: string
          avatar_url?: string
          created_at?: string
        }
        Update: {
          id?: string
          role?: UserRole
          full_name?: string
          phone?: string
          avatar_url?: string
          created_at?: string
        }
      }
      properties: {
        Row: {
          id: string
          seller_id: string
          title: string
          description: string
          property_type: PropertyType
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
          status: PropertyStatus
          rejection_reason: string
          verified_by: string | null
          verified_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          seller_id: string
          title: string
          description?: string
          property_type: PropertyType
          price: number
          price_unit: string
          area_value: number
          area_unit: string
          shape?: string
          facing_direction?: string
          latitude: number
          longitude: number
          address: string
          district?: string
          taluk?: string
          village?: string
          google_maps_link?: string
          dtcp_number?: string
          rera_number?: string
          status?: PropertyStatus
          rejection_reason?: string
          verified_by?: string | null
          verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          seller_id?: string
          title?: string
          description?: string
          property_type?: PropertyType
          price?: number
          price_unit?: string
          area_value?: number
          area_unit?: string
          shape?: string
          facing_direction?: string
          latitude?: number
          longitude?: number
          address?: string
          district?: string
          taluk?: string
          village?: string
          google_maps_link?: string
          dtcp_number?: string
          rera_number?: string
          status?: PropertyStatus
          rejection_reason?: string
          verified_by?: string | null
          verified_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      property_images: {
        Row: {
          id: string
          property_id: string
          image_url: string
          is_primary: boolean
          created_at: string
        }
        Insert: {
          id?: string
          property_id: string
          image_url: string
          is_primary?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          property_id?: string
          image_url?: string
          is_primary?: boolean
          created_at?: string
        }
      }
      property_documents: {
        Row: {
          id: string
          property_id: string
          document_type: string
          document_url: string
          uploaded_at: string
        }
        Insert: {
          id?: string
          property_id: string
          document_type: string
          document_url: string
          uploaded_at?: string
        }
        Update: {
          id?: string
          property_id?: string
          document_type?: string
          document_url?: string
          uploaded_at?: string
        }
      }
      property_amenities: {
        Row: {
          id: string
          property_id: string
          amenity_type: string
          amenity_name: string
          distance_meters: number
          latitude: number | null
          longitude: number | null
        }
        Insert: {
          id?: string
          property_id: string
          amenity_type: string
          amenity_name?: string
          distance_meters?: number
          latitude?: number | null
          longitude?: number | null
        }
        Update: {
          id?: string
          property_id?: string
          amenity_type?: string
          amenity_name?: string
          distance_meters?: number
          latitude?: number | null
          longitude?: number | null
        }
      }
      inquiries: {
        Row: {
          id: string
          property_id: string
          buyer_id: string
          seller_id: string
          message: string
          contact_phone: string
          status: InquiryStatus
          created_at: string
        }
        Insert: {
          id?: string
          property_id: string
          buyer_id: string
          seller_id: string
          message?: string
          contact_phone?: string
          status?: InquiryStatus
          created_at?: string
        }
        Update: {
          id?: string
          property_id?: string
          buyer_id?: string
          seller_id?: string
          message?: string
          contact_phone?: string
          status?: InquiryStatus
          created_at?: string
        }
      }
      whatsapp_listings: {
        Row: {
          id: string
          whatsapp_number: string
          raw_message: string
          property_id: string | null
          status: WhatsappStatus
          notes: string
          received_at: string
        }
        Insert: {
          id?: string
          whatsapp_number: string
          raw_message: string
          property_id?: string | null
          status?: WhatsappStatus
          notes?: string
          received_at?: string
        }
        Update: {
          id?: string
          whatsapp_number?: string
          raw_message?: string
          property_id?: string | null
          status?: WhatsappStatus
          notes?: string
          received_at?: string
        }
      }
      admin_logs: {
        Row: {
          id: string
          admin_id: string
          action: string
          target_type: string
          target_id: string | null
          notes: string
          created_at: string
        }
        Insert: {
          id?: string
          admin_id: string
          action: string
          target_type: string
          target_id?: string | null
          notes?: string
          created_at?: string
        }
        Update: {
          id?: string
          admin_id?: string
          action?: string
          target_type?: string
          target_id?: string | null
          notes?: string
          created_at?: string
        }
      }
    }
    Views: {}
    Functions: {}
    Enums: {
      user_role: UserRole
      property_type: PropertyType
      property_status: PropertyStatus
      inquiry_status: InquiryStatus
      whatsapp_status: WhatsappStatus
    }
  }
}
