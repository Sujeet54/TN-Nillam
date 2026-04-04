import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useUIStore } from '../../store/uiStore'

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-warning/20 text-yellow-800',
  approved: 'bg-success/20 text-success',
  rejected: 'bg-error/20 text-error',
  sold: 'bg-info/20 text-info',
}

export default function AdminPropertiesPage() {
  const { setToast } = useUIStore()
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('pending')
  const [search, setSearch] = useState('')
  const [reviewProperty, setReviewProperty] = useState<any | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    loadProperties()
  }, [filter])

  const loadProperties = async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('properties')
        .select(`
          *,
          seller:profiles(full_name, phone),
          images:property_images(image_url, is_primary),
          documents:property_documents(document_type, document_url)
        `)
        .order('created_at', { ascending: false })

      if (filter !== 'all') {
        query = query.eq('status', filter)
      }

      const { data, error } = await query
      if (error) throw error
      setProperties(data || [])
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to load properties', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    if (!reviewProperty) return
    setProcessing(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('properties')
        .update({
          status: 'approved',
          verified_by: user.id,
          verified_at: new Date().toISOString(),
        })
        .eq('id', reviewProperty.id)

      if (error) throw error

      await supabase.from('admin_logs').insert({
        admin_id: user.id,
        action: 'approve',
        target_type: 'property',
        target_id: reviewProperty.id,
        notes: adminNotes || 'Property approved after verification',
      })

      setToast({ message: 'Property approved successfully!', type: 'success' })
      setReviewProperty(null)
      setRejectionReason('')
      setAdminNotes('')
      loadProperties()
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to approve', type: 'error' })
    } finally {
      setProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!reviewProperty || !rejectionReason.trim()) {
      setToast({ message: 'Please provide a rejection reason', type: 'error' })
      return
    }
    setProcessing(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error } = await supabase
        .from('properties')
        .update({
          status: 'rejected',
          verified_by: user.id,
          verified_at: new Date().toISOString(),
          rejection_reason: rejectionReason,
        })
        .eq('id', reviewProperty.id)

      if (error) throw error

      await supabase.from('admin_logs').insert({
        admin_id: user.id,
        action: 'reject',
        target_type: 'property',
        target_id: reviewProperty.id,
        notes: rejectionReason,
      })

      setToast({ message: 'Property rejected', type: 'warning' })
      setReviewProperty(null)
      setRejectionReason('')
      setAdminNotes('')
      loadProperties()
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to reject', type: 'error' })
    } finally {
      setProcessing(false)
    }
  }

  const filteredProperties = search
    ? properties.filter(
        (p) =>
          p.title?.toLowerCase().includes(search.toLowerCase()) ||
          p.seller?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
          p.district?.toLowerCase().includes(search.toLowerCase())
      )
    : properties

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Property Management</h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search properties..."
            className="px-4 py-2 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
          />
          <div className="flex gap-2">
            {['all', 'pending', 'approved', 'rejected', 'sold'].map((f) => (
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

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {loading ? (
          <div className="p-6 sm:p-12 text-center">
            <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-text-secondary mt-2 sm:mt-3">Loading...</p>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="p-6 sm:p-12 text-center text-text-secondary">No properties found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface">
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Property</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Seller</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Type</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Price</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Status</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Date</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProperties.map((prop) => (
                  <tr key={prop.id} className="border-t border-border hover:bg-surface/50">
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <div className="flex items-center gap-3">
                        {prop.images?.[0]?.image_url && (
                          <img
                            src={prop.images[0].image_url}
                            alt=""
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        )}
                        <div>
                          <p className="font-medium text-text-primary text-sm truncate max-w-[200px]">{prop.title}</p>
                          <p className="text-xs text-text-muted">{prop.district}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm text-text-secondary">{prop.seller?.full_name || '-'}</td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm text-text-secondary capitalize">{prop.property_type?.replace('_', ' ')}</td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm font-medium text-text-primary">₹{Number(prop.price).toLocaleString('en-IN')}</td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[prop.status]}`}>
                        {prop.status}
                      </span>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm text-text-secondary">
                      {new Date(prop.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <button
                        onClick={() => setReviewProperty(prop)}
                        className="text-sm text-primary hover:underline font-medium"
                      >
                        {prop.status === 'pending' ? 'Review' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewProperty && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => { setReviewProperty(null); setRejectionReason(''); setAdminNotes('') }}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-6 border-b border-border">
              <h3 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">
                {reviewProperty.status === 'pending' ? 'Review Property' : 'Property Details'}
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:p-6 p-4 sm:p-6">
              {/* Left: Property Details */}
              <div className="space-y-6">
                {/* Images */}
                <div>
                  <h4 className="font-medium text-text-primary mb-3">Property Images</h4>
                  {reviewProperty.images?.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {reviewProperty.images.map((img: any, i: number) => (
                        <img
                          key={i}
                          src={img.image_url}
                          alt=""
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-text-muted">No images uploaded</p>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-3">
                  <h4 className="font-medium text-text-primary">Details</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-text-secondary">Title:</span><p className="font-medium">{reviewProperty.title}</p></div>
                    <div><span className="text-text-secondary">Type:</span><p className="font-medium capitalize">{reviewProperty.property_type?.replace('_', ' ')}</p></div>
                    <div><span className="text-text-secondary">Price:</span><p className="font-medium">₹{Number(reviewProperty.price).toLocaleString('en-IN')}</p></div>
                    <div><span className="text-text-secondary">Area:</span><p className="font-medium">{reviewProperty.area_value} {reviewProperty.area_unit}</p></div>
                    <div><span className="text-text-secondary">Shape:</span><p className="font-medium">{reviewProperty.shape || '-'}</p></div>
                    <div><span className="text-text-secondary">Facing:</span><p className="font-medium">{reviewProperty.facing_direction || '-'}</p></div>
                    <div><span className="text-text-secondary">Seller:</span><p className="font-medium">{reviewProperty.seller?.full_name || '-'}</p></div>
                    <div><span className="text-text-secondary">Phone:</span><p className="font-medium">{reviewProperty.seller?.phone || '-'}</p></div>
                  </div>
                </div>

                {/* Location */}
                <div>
                  <h4 className="font-medium text-text-primary mb-2">Location</h4>
                  <p className="text-sm text-text-secondary">{reviewProperty.address}</p>
                  <p className="text-sm text-text-muted">{reviewProperty.village}, {reviewProperty.taluk}, {reviewProperty.district}</p>
                  {reviewProperty.google_maps_link && (
                    <a
                      href={reviewProperty.google_maps_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline mt-1 inline-block"
                    >
                      Open in Google Maps →
                    </a>
                  )}
                </div>

                {/* DTCP / RERA */}
                {(reviewProperty.dtcp_number || reviewProperty.rera_number) && (
                  <div className="grid grid-cols-2 gap-3">
                    {reviewProperty.dtcp_number && (
                      <div className="bg-surface rounded-lg p-3">
                        <p className="text-xs text-text-muted">DTCP Number</p>
                        <p className="font-mono text-sm font-medium">{reviewProperty.dtcp_number}</p>
                      </div>
                    )}
                    {reviewProperty.rera_number && (
                      <div className="bg-surface rounded-lg p-3">
                        <p className="text-xs text-text-muted">RERA Number</p>
                        <p className="font-mono text-sm font-medium">{reviewProperty.rera_number}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Documents */}
                <div>
                  <h4 className="font-medium text-text-primary mb-3">Documents</h4>
                  {reviewProperty.documents?.length > 0 ? (
                    <div className="space-y-2">
                      {reviewProperty.documents.map((doc: any) => (
                        <a
                          key={doc.id}
                          href={doc.document_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 bg-surface rounded-lg hover:bg-surface-hover transition-colors"
                        >
                          <svg className="w-5 h-5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <div>
                            <p className="text-sm font-medium text-text-primary capitalize">{doc.document_type?.replace('_', ' ')}</p>
                            <p className="text-xs text-text-muted">Click to view</p>
                          </div>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-text-muted">No documents uploaded</p>
                  )}
                </div>
              </div>

              {/* Right: Map + Actions */}
              <div className="space-y-6">
                {/* Map */}
                <div>
                  <h4 className="font-medium text-text-primary mb-3">Location Verification</h4>
                  <div className="w-full h-64 rounded-lg overflow-hidden bg-surface">
                    <iframe
                      src={`https://www.google.com/maps?q=${reviewProperty.latitude},${reviewProperty.longitude}&z=16&output=embed`}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      title="Property Location"
                    />
                  </div>
                  <p className="text-xs text-text-muted mt-2">
                    Coordinates: {reviewProperty.latitude}, {reviewProperty.longitude}
                  </p>
                </div>

                {/* Actions */}
                {reviewProperty.status === 'pending' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-text-primary mb-1">Admin Notes (Optional)</label>
                      <textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-none"
                        placeholder="Internal notes..."
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={handleApprove}
                        disabled={processing}
                        className="flex-1 py-3 bg-success text-white font-medium rounded-lg hover:bg-success/90 transition-colors disabled:opacity-50"
                      >
                        {processing ? 'Processing...' : '✓ Approve'}
                      </button>
                      <button
                        onClick={() => document.getElementById('reject-section')?.scrollIntoView({ behavior: 'smooth' })}
                        className="flex-1 py-3 bg-error text-white font-medium rounded-lg hover:bg-error/90 transition-colors"
                      >
                        ✕ Reject
                      </button>
                    </div>

                    <div id="reject-section" className="p-4 bg-error/5 rounded-lg border border-error/20">
                      <label className="block text-sm font-medium text-text-primary mb-1">Rejection Reason *</label>
                      <textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-error/30 rounded-lg text-sm focus:ring-2 focus:ring-error focus:border-error outline-none resize-none"
                        placeholder="Explain why this property is being rejected..."
                      />
                      <button
                        onClick={handleReject}
                        disabled={processing || !rejectionReason.trim()}
                        className="mt-2 sm:mt-3 w-full py-2 bg-error text-white font-medium rounded-lg hover:bg-error/90 transition-colors disabled:opacity-50"
                      >
                        {processing ? 'Processing...' : 'Confirm Reject'}
                      </button>
                    </div>
                  </div>
                )}

                {reviewProperty.status !== 'pending' && (
                  <div className="p-4 bg-surface rounded-lg">
                    <p className="text-sm font-medium text-text-primary">Status: <span className="capitalize">{reviewProperty.status}</span></p>
                    {reviewProperty.rejection_reason && (
                      <p className="text-sm text-error mt-2">Reason: {reviewProperty.rejection_reason}</p>
                    )}
                    {reviewProperty.verified_at && (
                      <p className="text-xs text-text-muted mt-2">
                        Verified on {new Date(reviewProperty.verified_at).toLocaleDateString('en-IN')}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
