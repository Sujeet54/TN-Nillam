import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const signupSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Enter a valid phone number'),
})

export const propertySchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters').max(200),
  description: z.string().min(50, 'Description must be at least 50 characters').max(5000),
  property_type: z.enum(['commercial', 'residential', 'farm_land']),
  price: z.coerce.number().positive('Price must be greater than 0').max(9999999999, 'Price exceeds maximum allowed'),
  price_unit: z.string().min(1, 'Select a price unit'),
  area_value: z.coerce.number().positive('Area must be greater than 0').max(40468600, 'Area exceeds maximum allowed'),
  area_unit: z.enum(['cent', 'ground', 'acre', 'sqft', 'sqm', 'hectare', 'ankanam', 'guntha']),
  shape: z.string().min(1, 'Select a shape'),
  facing_direction: z.string().min(1, 'Select a facing direction'),
  latitude: z.coerce.number().min(8.0, 'Latitude must be within Tamil Nadu').max(13.5, 'Latitude must be within Tamil Nadu'),
  longitude: z.coerce.number().min(76.0, 'Longitude must be within Tamil Nadu').max(80.5, 'Longitude must be within Tamil Nadu'),
  address: z.string().min(10, 'Enter a complete address'),
  district: z.string().min(1, 'Select a district'),
  taluk: z.string().min(1, 'Enter taluk'),
  village: z.string().min(1, 'Enter village/ward'),
  google_maps_link: z.string().url('Enter a valid Google Maps URL').or(z.literal('')),
  dtcp_number: z.string().optional(),
  rera_number: z.string().regex(/^[A-Z]{2}\/\d{2}\/\d{4}\/\d{7}$/, 'Invalid RERA format. Use: TN/XX/YYYY/NNNNNNN').or(z.literal('')),
  images: z.array(z.instanceof(File)).min(1, 'At least 1 image required').max(4, 'Maximum 4 images allowed'),
  documents: z.array(z.object({
    file: z.instanceof(File),
    type: z.string().min(1, 'Select document type'),
  })).max(5, 'Maximum 5 documents allowed'),
})

export const inquirySchema = z.object({
  message: z.string().min(10, 'Message must be at least 10 characters').max(2000),
  contact_phone: z.string().min(10, 'Enter a valid phone number'),
})

export const reraRegex = /^[A-Z]{2}\/\d{2}\/\d{4}\/\d{7}$/
