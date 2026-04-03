import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useUIStore } from '../../store/uiStore'

const STATUS_COLORS: Record<string, string> = {
  new: 'bg-info/20 text-info',
  contacted: 'bg-warning/20 text-yellow-800',
  resolved: 'bg-success/20 text-success',
  closed: 'bg-gray-200 text-gray-600',
}

export default function AdminInquiriesPage() {
  const { setToast } = useUIStore()
  const [inquiries, setInquiries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    loadInquiries()
  }, [])

  const loadInquiries = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('inquiries')
        .select(`
          *,
          property:properties(title, property_type),
          buyer:profiles(full_name, phone),
          seller:profiles(full_name, phone)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setInquiries(data || [])
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to load inquiries', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (inquiryId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('inquiries')
        .update({ status: newStatus })
        .eq('id', inquiryId)

      if (error) throw error
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === inquiryId ? { ...inq, status: newStatus } : inq))
      )
      setToast({ message: `Status updated to ${newStatus}`, type: 'success' })
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to update', type: 'error' })
    }
  }

  const handleExport = () => {
    const headers = ['Buyer', 'Phone', 'Property', 'Message', 'Status', 'Date']
    const rows = inquiries.map((inq) => [
      inq.buyer?.full_name || 'Anonymous',
      inq.contact_phone || inq.buyer?.phone || '',
      inq.property?.title || '',
      inq.message || '',
      inq.status,
      new Date(inq.created_at).toLocaleDateString('en-IN'),
    ])

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `inquiries_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    setToast({ message: 'Inquiries exported to CSV', type: 'success' })
  }

  const filteredInquiries = filter === 'all'
    ? inquiries
    : inquiries.filter((inq) => inq.status === filter)

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Inquiry Management</h2>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            className="px-4 py-2 text-sm bg-white border border-border rounded-lg hover:bg-surface transition-colors font-medium"
          >
            Export CSV
          </button>
          <div className="flex gap-2">
            {['all', 'new', 'contacted', 'resolved', 'closed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-2 text-sm rounded-lg font-medium transition-colors ${
                  filter === f
                    ? 'bg-primary text-white'
                    : 'bg-white border border-border text-text-secondary hover:bg-surface'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {loading ? (
          <div className="p-6 sm:p-12 text-center">
            <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-text-secondary mt-2 sm:mt-3">Loading...</p>
          </div>
        ) : filteredInquiries.length === 0 ? (
          <div className="p-6 sm:p-12 text-center text-text-secondary">No inquiries found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface">
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Buyer</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Property</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Message</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Phone</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Status</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Date</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInquiries.map((inq) => (
                  <tr key={inq.id} className="border-t border-border hover:bg-surface/50">
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <p className="font-medium text-text-primary text-sm">{inq.buyer?.full_name || 'Anonymous'}</p>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <p className="text-sm text-text-primary truncate max-w-[150px]">{inq.property?.title || '-'}</p>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <p className="text-sm text-text-secondary max-w-[200px] truncate">{inq.message || '-'}</p>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm text-text-primary">{inq.contact_phone || inq.buyer?.phone || '-'}</td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[inq.status]}`}>
                        {inq.status}
                      </span>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm text-text-secondary">
                      {new Date(inq.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <select
                        value={inq.status}
                        onChange={(e) => handleStatusChange(inq.id, e.target.value)}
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
        )}
      </div>
    </div>
  )
}
