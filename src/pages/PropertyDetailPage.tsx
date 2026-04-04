import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { propertyService } from '../services/propertyService'
import { inquiryService } from '../services/inquiryService'
import { formatPrice, formatArea, convertArea, AREA_UNITS } from '../lib/converters'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import type { PropertyWithDetails } from '../types'

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthStore()
  const { setToast } = useUIStore()
  const [property, setProperty] = useState<PropertyWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [showInquiryModal, setShowInquiryModal] = useState(false)
  const [inquiryMessage, setInquiryMessage] = useState('')
  const [inquiryPhone, setInquiryPhone] = useState('')
  const [sendingInquiry, setSendingInquiry] = useState(false)
  const [alreadyInquired, setAlreadyInquired] = useState(false)

  useEffect(() => {
    if (id) loadProperty()
  }, [id])

  const loadProperty = async () => {
    if (!id) return
    setLoading(true)
    try {
      const data = await propertyService.getPropertyById(id)
      setProperty(data)

      // Check if user already inquired about this property
      if (user) {
        const inquiries = await inquiryService.getBuyerInquiries(user.id)
        const found = inquiries?.some((inq: any) => inq.property_id === id)
        setAlreadyInquired(!!found)
      }
    } catch (err) {
      console.error('Failed to load property:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleInquiry = async () => {
    if (!user || !property) return
    if (!inquiryMessage.trim() || !inquiryPhone.trim()) {
      setToast({ message: 'Please fill in all fields', type: 'error' })
      return
    }
    setSendingInquiry(true)
    try {
      await inquiryService.createInquiry(property.id, user.id, property.seller_id, inquiryMessage, inquiryPhone)
      setToast({ message: 'Inquiry sent to seller!', type: 'success' })
      setShowInquiryModal(false)
      setInquiryMessage('')
      setInquiryPhone('')
      setAlreadyInquired(true)
    } catch (err: any) {
      if (err.message === 'DUPLICATE') {
        setToast({ message: 'You already sent an inquiry for this property.', type: 'warning' })
        setAlreadyInquired(true)
      } else {
        setToast({ message: err.message || 'Failed to send inquiry', type: 'error' })
      }
    } finally {
      setSendingInquiry(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-center px-4">
          <h2 className="text-2xl font-heading font-semibold text-text-primary mb-2">Property Not Found</h2>
          <Link to="/map" className="text-primary hover:underline">Browse Properties</Link>
        </div>
      </div>
    )
  }

  const primaryImage = property.images.find((i) => i.is_primary)?.image_url || property.images[0]?.image_url

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {/* Breadcrumb */}
        <div className="hidden sm:flex items-center gap-2 text-sm text-text-secondary mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link to="/map" className="hover:text-primary">Properties</Link>
          <span>/</span>
          <span className="text-text-primary truncate">{property.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left: Images & Details */}
          <div className="lg:col-span-2 space-y-6 lg:space-y-8">
            {/* Image Gallery */}
            <div className="bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow">
              {primaryImage ? (
                <img
                  src={activeImage < property.images.length ? property.images[activeImage]?.image_url : primaryImage}
                  alt={property.title}
                  className="w-full h-56 sm:h-72 md:h-96 object-cover"
                />
              ) : (
                <div className="w-full h-56 sm:h-72 md:h-96 bg-surface flex items-center justify-center">
                  <span className="text-text-muted">No images available</span>
                </div>
              )}
              {property.images.length > 1 && (
                <div className="flex gap-2 p-3 sm:p-4 overflow-x-auto">
                  {property.images.map((img, i) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImage(i)}
                      className={`w-16 sm:w-20 h-12 sm:h-14 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors ${
                        i === activeImage ? 'border-primary' : 'border-transparent'
                      }`}
                    >
                      <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Property Details */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl font-heading font-bold text-text-primary">{property.title}</h1>
                  <p className="text-sm sm:text-base text-text-secondary mt-1">{property.address}</p>
                </div>
                <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full capitalize self-start flex-shrink-0">
                  {property.property_type.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 py-4 sm:py-6 border-y border-border">
                <div>
                  <p className="text-xs sm:text-sm text-text-muted">Price</p>
                  <p className="text-lg sm:text-xl font-heading font-bold text-primary mt-1">{formatPrice(property.price)}</p>
                  {property.price_unit !== 'total' && (
                    <p className="text-xs text-text-secondary">{property.price_unit}</p>
                  )}
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-text-muted">Area</p>
                  <p className="text-lg sm:text-xl font-heading font-bold text-text-primary mt-1">
                    {formatArea(property.area_value, property.area_unit)}
                  </p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-text-muted">Shape</p>
                  <p className="text-base sm:text-lg font-medium text-text-primary mt-1 capitalize">{property.shape || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm text-text-muted">Facing</p>
                  <p className="text-base sm:text-lg font-medium text-text-primary mt-1">{property.facing_direction || 'N/A'}</p>
                </div>
              </div>

              {/* DTCP / RERA */}
              {(property.dtcp_number || property.rera_number) && (
                <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {property.dtcp_number && (
                    <div className="bg-surface rounded-lg p-3 sm:p-4">
                      <p className="text-xs sm:text-sm text-text-muted">DTCP Approval Number</p>
                      <p className="font-mono text-sm sm:text-base text-text-primary mt-1 break-all">{property.dtcp_number}</p>
                    </div>
                  )}
                  {property.rera_number && (
                    <div className="bg-surface rounded-lg p-3 sm:p-4">
                      <p className="text-xs sm:text-sm text-text-muted">RERA Registration Number</p>
                      <p className="font-mono text-sm sm:text-base text-text-primary mt-1 break-all">{property.rera_number}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Area Conversions */}
              <div className="mt-4 sm:mt-6">
                <h3 className="font-heading font-semibold text-text-primary mb-3 text-base sm:text-lg">Area in Other Units</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                  {AREA_UNITS.filter((u) => u.value !== property.area_unit).slice(0, 4).map((unit) => (
                    <div key={unit.value} className="bg-surface rounded-lg p-2 sm:p-3">
                      <p className="text-xs text-text-muted">{unit.label}</p>
                      <p className="font-medium text-sm sm:text-base text-text-primary mt-0.5">
                        {convertArea(property.area_value, property.area_unit, unit.value).toLocaleString('en-IN', {
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Description */}
              {property.description && (
                <div className="mt-4 sm:mt-6">
                  <h3 className="font-heading font-semibold text-text-primary mb-2 text-base sm:text-lg">Description</h3>
                  <p className="text-sm sm:text-base text-text-secondary whitespace-pre-wrap">{property.description}</p>
                </div>
              )}

              {/* Google Maps Link */}
              {property.google_maps_link && (
                <div className="mt-4 sm:mt-6">
                  <a
                    href={property.google_maps_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:underline text-sm sm:text-base"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    View on Google Maps
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right: Contact & Location */}
          <div className="space-y-4 sm:space-y-6">
            {/* Contact Card */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow">
              <h3 className="font-heading font-semibold text-text-primary mb-4 text-base sm:text-lg">Interested? Contact Seller</h3>

              {alreadyInquired && user ? (
                /* Show seller contact info after inquiry */
                <div className="space-y-4">
                  <div className="bg-success/10 rounded-lg p-4 border border-success/20">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      <p className="text-sm font-medium text-success">Inquiry Sent Successfully</p>
                    </div>
                    <p className="text-xs text-text-secondary">The seller will contact you shortly. You can also reach them directly:</p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-surface rounded-lg">
                      <svg className="w-5 h-5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <div>
                        <p className="text-xs text-text-muted">Seller Name</p>
                        <p className="text-sm font-medium text-text-primary">{property.seller?.full_name || 'N/A'}</p>
                      </div>
                    </div>
                    {property.seller?.phone && (
                      <div className="flex items-center gap-3 p-3 bg-surface rounded-lg">
                        <svg className="w-5 h-5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <div>
                          <p className="text-xs text-text-muted">Phone</p>
                          <a href={`tel:${property.seller.phone}`} className="text-sm font-medium text-primary hover:underline">
                            {property.seller.phone}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (!user) {
                      setToast({ message: 'Please sign in to contact the seller', type: 'info' })
                      return
                    }
                    setShowInquiryModal(true)
                  }}
                  className="w-full py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors text-sm sm:text-base"
                >
                  Contact Seller
                </button>
              )}
            </div>

            {/* Location */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow">
              <h3 className="font-heading font-semibold text-text-primary mb-4 text-base sm:text-lg">Location</h3>
              <div className="w-full h-48 sm:h-64 rounded-lg overflow-hidden bg-surface">
                <iframe
                  src={`https://www.google.com/maps?q=${property.latitude},${property.longitude}&z=15&output=embed`}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  title="Property Location"
                />
              </div>
              <p className="text-sm text-text-secondary mt-3">{property.address}</p>
              <p className="text-xs text-text-muted mt-1">
                {property.village}, {property.taluk}, {property.district}, Tamil Nadu
              </p>
            </div>

            {/* Amenities placeholder */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow">
              <h3 className="font-heading font-semibold text-text-primary mb-4 text-base sm:text-lg">Nearby Amenities</h3>
              <p className="text-sm text-text-secondary">Amenities will be displayed here once fetched from the map.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Inquiry Modal */}
      {showInquiryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50" onClick={() => setShowInquiryModal(false)}>
          <div className="bg-white rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 w-full sm:max-w-md max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Contact Seller</h3>
              <button onClick={() => setShowInquiryModal(false)} className="p-2 text-text-muted hover:text-text-primary">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none text-sm sm:text-base"
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Message</label>
                <textarea
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none resize-none text-sm sm:text-base"
                  placeholder="I'm interested in this property..."
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowInquiryModal(false)}
                  className="flex-1 py-3 border border-border rounded-lg text-text-primary font-medium hover:bg-surface transition-colors text-sm sm:text-base"
                >
                  Cancel
                </button>
                <button
                  onClick={handleInquiry}
                  disabled={sendingInquiry}
                  className="flex-1 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 text-sm sm:text-base"
                >
                  {sendingInquiry ? 'Sending...' : 'Send Inquiry'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
