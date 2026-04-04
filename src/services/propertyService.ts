import { supabase } from '../lib/supabase'
import { rateLimiter } from '../lib/rateLimiter'
import type { Property, PropertyWithDetails, PropertyWithImages } from '../types'

export const propertyService = {
  async getApprovedProperties() {
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        images:property_images(*)
      `)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as PropertyWithImages[]
  },

  async getPropertiesInBounds(swLat: number, swLng: number, neLat: number, neLng: number) {
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        images:property_images(*)
      `)
      .eq('status', 'approved')
      .gte('latitude', swLat)
      .lte('latitude', neLat)
      .gte('longitude', swLng)
      .lte('longitude', neLng)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as PropertyWithImages[]
  },

  async getPropertyById(id: string) {
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        images:property_images(*),
        documents:property_documents(*),
        amenities:property_amenities(*),
        seller:profiles(full_name, phone, avatar_url)
      `)
      .eq('id', id)
      .eq('status', 'approved')
      .single()

    if (error) throw error
    return data as PropertyWithDetails
  },

  async createProperty(property: Omit<Property, 'id' | 'created_at' | 'updated_at' | 'verified_by' | 'verified_at'>) {
    const { data, error } = await (supabase
      .from('properties') as any)
      .insert(property)
      .select()
      .single()

    if (error) throw error
    return data as Property
  },

  async updateProperty(id: string, updates: Partial<Property>) {
    const { data, error } = await (supabase
      .from('properties') as any)
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data as Property
  },

  async getSellerProperties(sellerId: string) {
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        images:property_images(*)
      `)
      .eq('seller_id', sellerId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as PropertyWithImages[]
  },

  async getPendingProperties() {
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        images:property_images(*),
        documents:property_documents(*),
        seller:profiles(full_name, phone, avatar_url)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as PropertyWithDetails[]
  },

  async getAllProperties() {
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        images:property_images(*),
        seller:profiles(full_name, phone, avatar_url)
      `)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data as PropertyWithDetails[]
  },

  async uploadImage(propertyId: string, file: File, isPrimary: boolean) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${propertyId}/${crypto.randomUUID()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('property-images')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    const { data: { publicUrl } } = supabase.storage
      .from('property-images')
      .getPublicUrl(fileName)

    const { data, error } = await (supabase
      .from('property_images') as any)
      .insert({
        property_id: propertyId,
        image_url: publicUrl,
        is_primary: isPrimary,
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  async uploadDocument(propertyId: string, file: File, documentType: string) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${propertyId}/${crypto.randomUUID()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('property-documents')
      .upload(fileName, file)

    if (uploadError) throw uploadError

    const { data: { publicUrl } } = supabase.storage
      .from('property-documents')
      .getPublicUrl(fileName)

    const { data, error } = await (supabase
      .from('property_documents') as any)
      .insert({
        property_id: propertyId,
        document_type: documentType,
        document_url: publicUrl,
      })
      .select()
      .single()

    if (error) throw error
    return data
  },
}
