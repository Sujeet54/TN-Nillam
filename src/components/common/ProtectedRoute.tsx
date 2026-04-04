import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { supabase } from '../../lib/supabase'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: 'admin' | 'seller' | 'buyer'
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading, checkSession, fetchProfile } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [upgrading, setUpgrading] = useState(false)
  const [upgradeDone, setUpgradeDone] = useState(false)

  useEffect(() => {
    if (loading) {
      checkSession()
    }
  }, [loading, checkSession])

  // Handle seller auto-upgrade
  useEffect(() => {
    if (requiredRole === 'seller' && user?.role === 'buyer' && !upgrading && !upgradeDone) {
      setUpgrading(true)
      supabase
        .from('profiles')
        .update({ role: 'seller' })
        .eq('id', user.id)
        .select()
        .single()
        .then(async ({ data, error }) => {
          if (data && !error) {
            await fetchProfile(user.id)
            setUpgradeDone(true)
          } else {
            console.error('Role upgrade failed:', error)
            setUpgrading(false)
          }
        })
    }
  }, [requiredRole, user, upgrading, upgradeDone, fetchProfile])

  // After upgrade completes, navigate to listing
  useEffect(() => {
    if (upgradeDone && user?.role === 'seller') {
      setUpgrading(false)
      navigate('/listing', { replace: true })
    }
  }, [upgradeDone, user, navigate])

  if (loading || upgrading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-secondary">{upgrading ? 'Setting up your seller account...' : 'Loading...'}</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredRole === 'seller' && user.role === 'buyer') {
    return null
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
