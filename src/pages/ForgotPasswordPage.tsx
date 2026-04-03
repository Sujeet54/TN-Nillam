import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authService } from '../services/authService'
import { useUIStore } from '../store/uiStore'

export default function ForgotPasswordPage() {
  const { setToast } = useUIStore()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      setToast({ message: 'Please enter your email address', type: 'error' })
      return
    }
    setLoading(true)
    try {
      await authService.resetPassword(email)
      setSent(true)
      setToast({ message: 'Password reset email sent! Check your inbox.', type: 'success' })
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to send reset email', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface py-8 sm:py-12 px-3 sm:px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-5 sm:p-8 text-center">
          <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl sm:text-2xl font-heading font-semibold text-text-primary mb-2">Check Your Email</h2>
          <p className="text-text-secondary mb-6">
            We've sent a password reset link to <strong className="text-text-primary">{email}</strong>
          </p>
          <Link to="/login" className="text-primary font-medium hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface py-8 sm:py-12 px-3 sm:px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-lg p-5 sm:p-8">
          <div className="text-center mb-8">
            <Link to="/" className="text-xl sm:text-2xl font-heading font-bold text-primary">
              TN Nillam
            </Link>
            <h2 className="mt-3 sm:mt-4 text-xl sm:text-2xl font-heading font-semibold text-text-primary">
              Reset Password
            </h2>
            <p className="mt-2 text-text-secondary">Enter your email to receive a reset link</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-1">
                Email Address
              </label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                id="email"
                type="email"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-colors"
                placeholder="you@example.com"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>

          <p className="mt-3 sm:mt-4 sm:mt-6 text-center text-sm text-text-secondary">
            Remember your password?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
