import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useUIStore } from '../../store/uiStore'

export default function AdminWhatsAppPage() {
  const { setToast } = useUIStore()
  const [listings, setListings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedListing, setSelectedListing] = useState<any | null>(null)

  useEffect(() => {
    loadListings()
  }, [])

  const loadListings = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('whatsapp_listings')
        .select('*')
        .order('received_at', { ascending: false })

      if (error) throw error
      setListings(data || [])
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to load', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleMarkListed = async (listingId: string) => {
    try {
      const { error } = await supabase
        .from('whatsapp_listings')
        .update({ status: 'listed' })
        .eq('id', listingId)

      if (error) throw error
      setListings((prev) =>
        prev.map((l) => (l.id === listingId ? { ...l, status: 'listed' } : l))
      )
      setToast({ message: 'Marked as listed', type: 'success' })
      setSelectedListing(null)
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to update', type: 'error' })
    }
  }

  const handleMarkFailed = async (listingId: string) => {
    try {
      const { error } = await supabase
        .from('whatsapp_listings')
        .update({ status: 'failed' })
        .eq('id', listingId)

      if (error) throw error
      setListings((prev) =>
        prev.map((l) => (l.id === listingId ? { ...l, status: 'failed' } : l))
      )
      setToast({ message: 'Marked as failed', type: 'warning' })
      setSelectedListing(null)
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to update', type: 'error' })
    }
  }

  const STATUS_COLORS: Record<string, string> = {
    received: 'bg-info/20 text-info',
    processing: 'bg-warning/20 text-yellow-800',
    listed: 'bg-success/20 text-success',
    failed: 'bg-error/20 text-error',
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">WhatsApp Listings Queue</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {loading ? (
          <div className="p-6 sm:p-12 text-center">
            <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-text-secondary mt-2 sm:mt-3">Loading...</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="p-6 sm:p-12 text-center text-text-secondary">
            <p>No WhatsApp messages received yet.</p>
            <Link to="/sell" className="text-sm text-primary hover:underline mt-2 inline-block">
              View WhatsApp link →
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface">
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Phone</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Message Preview</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Status</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Received</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((listing) => (
                  <tr key={listing.id} className="border-t border-border hover:bg-surface/50">
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm text-text-primary">{listing.whatsapp_number}</td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <p className="text-sm text-text-secondary max-w-[300px] truncate">
                        {listing.raw_message?.substring(0, 100)}...
                      </p>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[listing.status]}`}>
                        {listing.status}
                      </span>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm text-text-secondary">
                      {new Date(listing.received_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <button
                        onClick={() => setSelectedListing(listing)}
                        className="text-sm text-primary hover:underline font-medium"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Modal */}
      {selectedListing && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedListing(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-lg p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-heading font-semibold text-text-primary mb-4">WhatsApp Message</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-text-secondary">From: <span className="text-text-primary font-medium">{selectedListing.whatsapp_number}</span></p>
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-1">Message:</p>
                <div className="bg-surface rounded-lg p-4 text-sm text-text-primary whitespace-pre-wrap">
                  {selectedListing.raw_message}
                </div>
              </div>
              <div>
                <p className="text-sm text-text-secondary">Status: <span className="font-medium capitalize">{selectedListing.status}</span></p>
                <p className="text-xs text-text-muted mt-1">
                  Received: {new Date(selectedListing.received_at).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => handleMarkListed(selectedListing.id)}
                  className="flex-1 py-3 bg-success text-white font-medium rounded-lg hover:bg-success/90 transition-colors"
                >
                  Mark as Listed
                </button>
                <button
                  onClick={() => handleMarkFailed(selectedListing.id)}
                  className="flex-1 py-3 bg-error text-white font-medium rounded-lg hover:bg-error/90 transition-colors"
                >
                  Mark as Failed
                </button>
              </div>
              <Link
                to="/listing"
                className="block text-center py-3 border border-border rounded-lg text-text-primary font-medium hover:bg-surface transition-colors"
              >
                Create Property Manually →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
