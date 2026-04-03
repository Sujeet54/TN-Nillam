import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function AuthCallback() {
  const navigate = useNavigate()
  const { checkSession, user } = useAuthStore()

  useEffect(() => {
    const handleCallback = async () => {
      await checkSession()
    }
    handleCallback()
  }, [checkSession])

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') navigate('/admin/dashboard')
      else if (user.role === 'seller') navigate('/seller/dashboard')
      else navigate('/')
    }
  }, [user, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-text-secondary font-body">Completing sign in...</p>
      </div>
    </div>
  )
}
