import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { inquiryService } from '../services/inquiryService'

const STATUS_COLORS: Record<string, string> = {
  new: 'bg-info/20 text-info',
  contacted: 'bg-warning/20 text-yellow-800',
  resolved: 'bg-success/20 text-success',
  closed: 'bg-gray-200 text-gray-600',
}

export default function BuyerInquiriesPage() {
  const { user } = useAuthStore()
  const [inquiries, setInquiries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) loadInquiries()
  }, [user])

  const loadInquiries = async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await inquiryService.getBuyerInquiries(user.id)
      setInquiries(data || [])
    } catch (err) {
      console.error('Failed to load inquiries:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text-primary">My Inquiries</h1>
            <p className="text-sm sm:text-base text-text-secondary mt-1">Track your property inquiries</p>
          </div>
          <Link
            to="/map"
            className="text-center px-4 sm:px-6 py-2.5 sm:py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors text-sm sm:text-base"
          >
            Browse Properties
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-text-secondary mt-3">Loading inquiries...</p>
            </div>
          ) : inquiries.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <p className="text-text-secondary mb-4">You haven't sent any inquiries yet.</p>
              <Link to="/map" className="text-primary font-medium hover:underline">
                Browse Properties →
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-surface">
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Property</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Your Message</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Phone</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((inq) => (
                      <tr key={inq.id} className="border-t border-border hover:bg-surface/50">
                        <td className="py-3 px-4">
                          <p className="font-medium text-text-primary text-sm truncate max-w-[200px]">
                            {inq.property?.title || 'Unknown Property'}
                          </p>
                          <p className="text-xs text-text-muted capitalize">
                            {inq.property?.property_type?.replace('_', ' ')}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-text-secondary max-w-[250px] truncate">
                            {inq.message || 'No message'}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-sm text-text-primary">{inq.contact_phone || '-'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[inq.status]}`}>
                            {inq.status.charAt(0).toUpperCase() + inq.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">
                          {new Date(inq.created_at).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <Link
                            to={`/property/${inq.property_id}`}
                            className="text-sm text-primary hover:underline"
                          >
                            View Property
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-border">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-medium text-text-primary text-sm truncate">
                        {inq.property?.title || 'Unknown Property'}
                      </p>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 ${STATUS_COLORS[inq.status]}`}>
                        {inq.status}
                      </span>
                    </div>
                    <p className="text-sm text-text-secondary mb-2">{inq.message || 'No message'}</p>
                    <div className="flex items-center justify-between text-xs text-text-muted">
                      <span>{new Date(inq.created_at).toLocaleDateString('en-IN')} • {inq.contact_phone || '-'}</span>
                      <Link to={`/property/${inq.property_id}`} className="text-primary font-medium">
                        View →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
