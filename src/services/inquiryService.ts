import { supabase } from '../lib/supabase'
import { rateLimiter } from '../lib/rateLimiter'
import type { Inquiry } from '../types'

export const inquiryService = {
  async createInquiry(propertyId: string, buyerId: string, sellerId: string, message: string, contactPhone: string) {
    if (!rateLimiter.check('inquiry', buyerId)) {
      throw new Error('Too many inquiries. Please try again in 15 minutes.')
    }

    const { data, error } = await (supabase.from('inquiries') as any)
      .insert({
        property_id: propertyId,
        buyer_id: buyerId,
        seller_id: sellerId,
        message,
        contact_phone: contactPhone,
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505' || error.message?.includes('unique constraint')) {
        throw new Error('DUPLICATE')
      }
      throw error
    }
    return data as Inquiry
  },

  async getBuyerInquiries(buyerId: string) {
    const { data, error } = await supabase
      .from('inquiries')
      .select(`
        *,
        property:properties(title, property_type)
      `)
      .eq('buyer_id', buyerId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  async getSellerInquiries(sellerId: string) {
    const { data, error } = await supabase
      .from('inquiries')
      .select(`
        *,
        property:properties(title, property_type),
        buyer:profiles!inquiries_buyer_id_fkey(full_name, phone)
      `)
      .eq('seller_id', sellerId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  async updateStatus(inquiryId: string, status: Inquiry['status']) {
    const { data, error } = await (supabase.from('inquiries') as any)
      .update({ status })
      .eq('id', inquiryId)
      .select()
      .single()

    if (error) throw error
    return data as Inquiry
  },

  async getAllInquiries() {
    const { data, error } = await supabase
      .from('inquiries')
      .select(`
        *,
        property:properties(title),
        buyer:profiles!inquiries_buyer_id_fkey(full_name, phone),
        seller:profiles!inquiries_seller_id_fkey(full_name, phone)
      `)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },
}
