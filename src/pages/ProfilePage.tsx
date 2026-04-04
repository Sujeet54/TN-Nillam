import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import { supabase } from '../lib/supabase'
import browserImageCompression from 'browser-image-compression'

const schema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Enter a valid phone number'),
})

type FormData = z.infer<typeof schema>

export default function ProfilePage() {
  const navigate = useNavigate()
  const { user, setUser, fetchProfile } = useAuthStore()
  const { setToast } = useUIStore()
  const [loading, setLoading] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [upgradingRole, setUpgradingRole] = useState(false)

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    reset({
      full_name: user.full_name,
      phone: user.phone,
    })
  }, [user, navigate, reset])

  const onSubmit = async (data: FormData) => {
    if (!user) return
    setLoading(true)
    try {
      const { data: updated, error } = await supabase
        .from('profiles')
        .update({ full_name: data.full_name, phone: data.phone })
        .eq('id', user.id)
        .select()
        .single()

      if (error) throw error
      setUser(updated)
      setToast({ message: 'Profile updated successfully!', type: 'success' })
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to update profile', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setAvatarUploading(true)
    try {
      const compressed = await browserImageCompression(file, {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 512,
        useWebWorker: true,
      })

      const fileExt = compressed.name.split('.').pop()
      const fileName = `${user.id}/avatar.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, compressed, { upsert: true })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName)

      const { data: updated, error } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id)
        .select()
        .single()

      if (error) throw error
      setUser(updated)
      setToast({ message: 'Avatar updated!', type: 'success' })
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to upload avatar', type: 'error' })
    } finally {
      setAvatarUploading(false)
    }
  }

  const handleBecomeSeller = async () => {
    if (!user || user.role === 'seller') return
    setUpgradingRole(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ role: 'seller' })
        .eq('id', user.id)
        .select()
        .single()

      if (error) throw error
      setUser(data)
      await fetchProfile(user.id)
      setToast({ message: 'You are now a seller! You can list properties.', type: 'success' })
      navigate('/listing')
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to upgrade role', type: 'error' })
    } finally {
      setUpgradingRole(false)
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-surface py-8 sm:py-12 px-3 sm:px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-5 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-heading font-semibold text-text-primary mb-6">
            Profile Settings
          </h2>

          <div className="flex items-center gap-6 mb-8 pb-8 border-b border-border">
            <div className="relative">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-xl sm:text-2xl font-heading font-bold text-primary">
                    {user.full_name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <label className="absolute bottom-0 right-0 w-7 h-7 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-dark transition-colors">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  disabled={avatarUploading}
                />
              </label>
            </div>
            <div>
              <p className="font-medium text-text-primary">{user.full_name}</p>
              <div className="flex items-center gap-2">
                <p className="text-sm text-text-secondary capitalize">{user.role}</p>
                {user.role === 'buyer' && (
                  <button
                    onClick={handleBecomeSeller}
                    disabled={upgradingRole}
                    className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium hover:bg-primary/20 transition-colors disabled:opacity-50"
                  >
                    {upgradingRole ? 'Upgrading...' : 'Become a Seller →'}
                  </button>
                )}
              </div>
              {avatarUploading && <p className="text-xs text-text-muted mt-1">Uploading...</p>}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="full_name" className="block text-sm font-medium text-text-primary mb-1">
                Full Name
              </label>
              <input
                {...register('full_name')}
                id="full_name"
                type="text"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-colors"
              />
              {errors.full_name && (
                <p className="mt-1 text-sm text-error">{errors.full_name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-text-primary mb-1">
                Phone Number
              </label>
              <input
                {...register('phone')}
                id="phone"
                type="tel"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-colors"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-error">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">
                Email
              </label>
              <input
                type="email"
                value={user.id}
                disabled
                className="w-full px-4 py-3 border border-border rounded-lg bg-surface text-text-secondary cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-text-muted">Email cannot be changed</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
