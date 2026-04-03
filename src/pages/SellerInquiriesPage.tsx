import { useEffect, useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import { inquiryService } from '../services/inquiryService'

const STATUS_COLORS: Record<string, string> = {
  new: 'bg-info/20 text-info',
  contacted: 'bg-warning/20 text-yellow-800',
  resolved: 'bg-success/20 text-success',
  closed: 'bg-gray-200 text-gray-600',
}

export default function SellerInquiriesPage() {
  const { user } = useAuthStore()
  const { setToast } = useUIStore()
  const [inquiries, setInquiries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    if (user) loadInquiries()
  }, [user])

  const loadInquiries = async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await inquiryService.getSellerInquiries(user.id)
      setInquiries(data || [])
    } catch (err) {
      console.error('Failed to load inquiries:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (inquiryId: string, newStatus: string) => {
    try {
      await inquiryService.updateStatus(inquiryId, newStatus as any)
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === inquiryId ? { ...inq, status: newStatus } : inq))
      )
      setToast({ message: `Status updated to ${newStatus}`, type: 'success' })
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to update status', type: 'error' })
    }
  }

  const filteredInquiries = filter === 'all'
    ? inquiries
    : inquiries.filter((inq) => inq.status === filter)

  const stats = {
    total: inquiries.length,
    new: inquiries.filter((i) => i.status === 'new').length,
    contacted: inquiries.filter((i) => i.status === 'contacted').length,
    resolved: inquiries.filter((i) => i.status === 'resolved').length,
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text-primary">Buyer Inquiries</h1>
            <p className="text-sm sm:text-base text-text-secondary mt-1">Manage inquiries from potential buyers</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
            <p className="text-xs sm:text-sm text-text-secondary">Total Inquiries</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-text-primary mt-1">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
            <p className="text-xs sm:text-sm text-text-secondary">New</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-info mt-1">{stats.new}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
            <p className="text-xs sm:text-sm text-text-secondary">Contacted</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-warning mt-1">{stats.contacted}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
            <p className="text-xs sm:text-sm text-text-secondary">Resolved</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-success mt-1">{stats.resolved}</p>
          </div>
        </div>

        {/* Inquiries */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-border">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">All Inquiries</h2>
              <div className="flex flex-wrap gap-2">
                {['all', 'new', 'contacted', 'resolved', 'closed'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg font-medium transition-colors ${
                      filter === f
                        ? 'bg-primary text-white'
                        : 'bg-surface text-text-secondary hover:bg-surface-hover'
                    }`}
                  >
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-text-secondary mt-3">Loading inquiries...</p>
            </div>
          ) : filteredInquiries.length === 0 ? (
            <div className="p-8 sm:p-12 text-center text-text-secondary">No inquiries found.</div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-surface">
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Buyer</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Property</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Message</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Phone</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInquiries.map((inquiry) => (
                      <tr key={inquiry.id} className="border-t border-border hover:bg-surface/50">
                        <td className="py-3 px-4">
                          <p className="font-medium text-text-primary text-sm">{inquiry.buyer?.full_name || 'Anonymous'}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-text-primary truncate max-w-[150px]">{inquiry.property?.title || 'Unknown'}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-text-secondary max-w-[200px] truncate">{inquiry.message || 'No message'}</p>
                        </td>
                        <td className="py-3 px-4 text-sm text-text-primary">{inquiry.contact_phone || inquiry.buyer?.phone || '-'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[inquiry.status]}`}>
                            {inquiry.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">
                          {new Date(inquiry.created_at).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={inquiry.status}
                            onChange={(e) => handleStatusChange(inquiry.id, e.target.value)}
                            className="px-2 py-1 text-sm border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-border">
                {filteredInquiries.map((inquiry) => (
                  <div key={inquiry.id} className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-medium text-text-primary text-sm">{inquiry.buyer?.full_name || 'Anonymous'}</p>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 ${STATUS_COLORS[inquiry.status]}`}>
                        {inquiry.status}
                      </span>
                    </div>
                    <p className="text-sm text-text-muted mb-1">{inquiry.property?.title || 'Unknown'}</p>
                    <p className="text-sm text-text-secondary mb-2">{inquiry.message || 'No message'}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-text-muted">
                        {new Date(inquiry.created_at).toLocaleDateString('en-IN')} • {inquiry.contact_phone || inquiry.buyer?.phone || '-'}
                      </p>
                      <select
                        value={inquiry.status}
                        onChange={(e) => handleStatusChange(inquiry.id, e.target.value)}
                        className="px-2 py-1 text-xs border border-border rounded-lg"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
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
