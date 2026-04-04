import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { propertyService } from '../services/propertyService'
import { inquiryService } from '../services/inquiryService'
import { formatPrice, formatArea } from '../lib/converters'
import type { PropertyWithImages } from '../types'

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-warning/20 text-yellow-800',
  approved: 'bg-success/20 text-success',
  rejected: 'bg-error/20 text-error',
  sold: 'bg-info/20 text-info',
}

export default function SellerDashboard() {
  const { user } = useAuthStore()
  const [properties, setProperties] = useState<PropertyWithImages[]>([])
  const [inquiryCount, setInquiryCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    if (user) loadData()
  }, [user])

  const loadData = async () => {
    if (!user) return
    setLoading(true)
    try {
      const [props, inquiries] = await Promise.all([
        propertyService.getSellerProperties(user.id),
        inquiryService.getSellerInquiries(user.id),
      ])
      setProperties(props)
      setInquiryCount(inquiries?.length || 0)
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredProperties = filter === 'all'
    ? properties
    : properties.filter((p) => p.status === filter)

  const stats = {
    total: properties.length,
    pending: properties.filter((p) => p.status === 'pending').length,
    approved: properties.filter((p) => p.status === 'approved').length,
    rejected: properties.filter((p) => p.status === 'rejected').length,
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-text-primary">Seller Dashboard</h1>
            <p className="text-sm sm:text-base text-text-secondary mt-1">Welcome back, {user.full_name}</p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/seller/inquiries"
              className="flex-1 sm:flex-none text-center px-4 sm:px-6 py-2.5 sm:py-3 bg-white text-primary border border-primary font-medium rounded-lg hover:bg-primary hover:text-white transition-colors text-sm sm:text-base"
            >
              Inquiries ({inquiryCount})
            </Link>
            <Link
              to="/listing"
              className="flex-1 sm:flex-none text-center px-4 sm:px-6 py-2.5 sm:py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors text-sm sm:text-base"
            >
              + List Property
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
            <p className="text-xs sm:text-sm text-text-secondary">Total Listings</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-text-primary mt-1">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
            <p className="text-xs sm:text-sm text-text-secondary">Pending Review</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-warning mt-1">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
            <p className="text-xs sm:text-sm text-text-secondary">Approved</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-success mt-1">{stats.approved}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
            <p className="text-xs sm:text-sm text-text-secondary">Inquiries</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-info mt-1">{inquiryCount}</p>
          </div>
        </div>

        {/* Properties */}
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-border">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">My Listings</h2>
              <div className="flex flex-wrap gap-2">
                {['all', 'pending', 'approved', 'rejected', 'sold'].map((f) => (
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
              <p className="text-text-secondary mt-3">Loading...</p>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <p className="text-text-secondary mb-4">No listings found.</p>
              <Link to="/listing" className="text-primary font-medium hover:underline">
                List your first property →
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
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Type</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Area</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Price</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-text-secondary">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProperties.map((property) => (
                      <tr key={property.id} className="border-t border-border hover:bg-surface/50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            {property.images.length > 0 && (
                              <img
                                src={property.images.find((i) => i.is_primary)?.image_url || property.images[0].image_url}
                                alt=""
                                className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="font-medium text-text-primary text-sm truncate">{property.title}</p>
                              <p className="text-xs text-text-muted">{property.district}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary capitalize">{property.property_type.replace('_', ' ')}</td>
                        <td className="py-3 px-4 text-sm text-text-secondary">{formatArea(property.area_value, property.area_unit)}</td>
                        <td className="py-3 px-4 text-sm font-medium text-text-primary">{formatPrice(property.price)}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[property.status]}`}>
                            {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">
                          {new Date(property.created_at).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4">
                          {property.status === 'pending' && (
                            <Link to={`/listing/${property.id}`} className="text-sm text-primary hover:underline">Edit</Link>
                          )}
                          {property.status === 'approved' && (
                            <Link to={`/property/${property.id}`} className="text-sm text-primary hover:underline">View</Link>
                          )}
                          {property.status === 'rejected' && (
                            <span className="text-xs text-error" title={property.rejection_reason}>Rejected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-border">
                {filteredProperties.map((property) => (
                  <div key={property.id} className="p-4">
                    <div className="flex items-start gap-3">
                      {property.images.length > 0 && (
                        <img
                          src={property.images.find((i) => i.is_primary)?.image_url || property.images[0].image_url}
                          alt=""
                          className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium text-text-primary text-sm truncate">{property.title}</p>
                          <span className={`px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 ${STATUS_COLORS[property.status]}`}>
                            {property.status}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-text-secondary">
                          <div>
                            <span className="text-text-muted">Type:</span> {property.property_type.replace('_', ' ')}
                          </div>
                          <div>
                            <span className="text-text-muted">Area:</span> {property.area_value} {property.area_unit}
                          </div>
                          <div>
                            <span className="text-text-muted">Price:</span> {formatPrice(property.price)}
                          </div>
                          <div>
                            <span className="text-text-muted">Date:</span> {new Date(property.created_at).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                        <div className="mt-3 flex gap-3">
                          {property.status === 'pending' && (
                            <Link to={`/listing/${property.id}`} className="text-sm text-primary font-medium">Edit →</Link>
                          )}
                          {property.status === 'approved' && (
                            <Link to={`/property/${property.id}`} className="text-sm text-primary font-medium">View →</Link>
                          )}
                          {property.status === 'rejected' && property.rejection_reason && (
                            <p className="text-xs text-error mt-1">Reason: {property.rejection_reason}</p>
                          )}
                        </div>
                      </div>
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
