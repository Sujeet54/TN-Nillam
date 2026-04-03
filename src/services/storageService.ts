import { supabase } from '../lib/supabase'

export const storageService = {
  async uploadAvatar(file: File, userId: string) {
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}/avatar.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, { upsert: true })

    if (uploadError) throw uploadError

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName)

    return publicUrl
  },

  async deleteImage(imageUrl: string) {
    const urlParts = imageUrl.split('/property-images/')
    if (urlParts.length < 2) return

    const path = urlParts[1]
    await supabase.storage
      .from('property-images')
      .remove([path])
  },

  async deleteDocument(documentUrl: string) {
    const urlParts = documentUrl.split('/property-documents/')
    if (urlParts.length < 2) return

    const path = urlParts[1]
    await supabase.storage
      .from('property-documents')
      .remove([path])
  },
}
