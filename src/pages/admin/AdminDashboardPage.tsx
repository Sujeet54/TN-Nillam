import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0,
    buyers: 0,
    sellers: 0,
    inquiries: 0,
    newInquiries: 0,
  })
  const [recentProperties, setRecentProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [
        { count: pendingCount },
        { count: approvedCount },
        { count: rejectedCount },
        { count: totalCount },
        { count: buyerCount },
        { count: sellerCount },
        { count: inquiryCount },
        { count: newInquiryCount },
        { data: recentProps },
      ] = await Promise.all([
        supabase.from('properties').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('properties').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
        supabase.from('properties').select('*', { count: 'exact', head: true }).eq('status', 'rejected'),
        supabase.from('properties').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'buyer'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'seller'),
        supabase.from('inquiries').select('*', { count: 'exact', head: true }),
        supabase.from('inquiries').select('*', { count: 'exact', head: true }).eq('status', 'new'),
        supabase
          .from('properties')
          .select('*, seller:profiles(full_name), images:property_images(image_url, is_primary)')
          .order('created_at', { ascending: false })
          .limit(5),
      ])

      setStats({
        pending: pendingCount || 0,
        approved: approvedCount || 0,
        rejected: rejectedCount || 0,
        total: totalCount || 0,
        buyers: buyerCount || 0,
        sellers: sellerCount || 0,
        inquiries: inquiryCount || 0,
        newInquiries: newInquiryCount || 0,
      })
      setRecentProperties(recentProps || [])
    } catch (err) {
      console.error('Failed to load dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl p-4 sm:p-4 sm:p-5 shadow-sm border border-border">
          <p className="text-xs sm:text-xs sm:text-sm text-text-secondary">Pending Review</p>
          <p className="text-2xl sm:text-2xl sm:text-3xl font-heading font-bold text-warning mt-1">{stats.pending}</p>
          <Link to="/admin/properties" className="text-xs text-primary hover:underline mt-2 inline-block">
            Review now →
          </Link>
        </div>
        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
          <p className="text-xs sm:text-sm text-text-secondary">Approved</p>
          <p className="text-2xl sm:text-3xl font-heading font-bold text-success mt-1">{stats.approved}</p>
        </div>
        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
          <p className="text-xs sm:text-sm text-text-secondary">Rejected</p>
          <p className="text-2xl sm:text-3xl font-heading font-bold text-error mt-1">{stats.rejected}</p>
        </div>
        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
          <p className="text-xs sm:text-sm text-text-secondary">Total Listings</p>
          <p className="text-2xl sm:text-3xl font-heading font-bold text-text-primary mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
          <p className="text-xs sm:text-sm text-text-secondary">Buyers</p>
          <p className="text-2xl sm:text-3xl font-heading font-bold text-info mt-1">{stats.buyers}</p>
        </div>
        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
          <p className="text-xs sm:text-sm text-text-secondary">Sellers</p>
          <p className="text-2xl sm:text-3xl font-heading font-bold text-primary mt-1">{stats.sellers}</p>
        </div>
        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
          <p className="text-xs sm:text-sm text-text-secondary">Total Inquiries</p>
          <p className="text-2xl sm:text-3xl font-heading font-bold text-text-primary mt-1">{stats.inquiries}</p>
        </div>
        <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-border">
          <p className="text-xs sm:text-sm text-text-secondary">New Inquiries</p>
          <p className="text-2xl sm:text-3xl font-heading font-bold text-accent mt-1">{stats.newInquiries}</p>
          <Link to="/admin/inquiries" className="text-xs text-primary hover:underline mt-2 inline-block">
            View all →
          </Link>
        </div>
      </div>

      {/* Recent Properties */}
      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-heading font-semibold text-text-primary">Recent Submissions</h2>
          <Link to="/admin/properties" className="text-sm text-primary hover:underline">
            View all →
          </Link>
        </div>
        {recentProperties.length === 0 ? (
          <div className="p-6 sm:p-8 text-center text-text-secondary">No properties submitted yet.</div>
        ) : (
          <div className="divide-y divide-border">
            {recentProperties.map((prop) => (
              <div key={prop.id} className="p-4 flex items-center gap-4">
                {prop.images?.[0]?.image_url && (
                  <img
                    src={prop.images[0].image_url}
                    alt=""
                    className="w-16 h-12 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-text-primary text-sm truncate">{prop.title}</p>
                  <p className="text-xs text-text-muted">{prop.district} • {prop.property_type}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  prop.status === 'pending' ? 'bg-warning/20 text-yellow-800' :
                  prop.status === 'approved' ? 'bg-success/20 text-success' :
                  'bg-error/20 text-error'
                }`}>
                  {prop.status}
                </span>
                <p className="text-xs text-text-secondary whitespace-nowrap">
                  {new Date(prop.created_at).toLocaleDateString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
