import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useUIStore } from '../../store/uiStore'

export default function AdminUsersPage() {
  const { setToast } = useUIStore()
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [roleFilter, setRoleFilter] = useState<string>('all')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (roleFilter !== 'all') {
        query = query.eq('role', roleFilter)
      }

      const { data, error } = await query
      if (error) throw error
      setUsers(data || [])
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to load users', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)

      if (error) throw error
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      )
      setToast({ message: `User role updated to ${newRole}`, type: 'success' })
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to update role', type: 'error' })
    }
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">User Management</h2>
        <div className="flex gap-2">
          {['all', 'admin', 'buyer', 'seller'].map((f) => (
            <button
              key={f}
              onClick={() => setRoleFilter(f)}
              className={`px-3 py-2 text-sm rounded-lg font-medium transition-colors ${
                roleFilter === f
                  ? 'bg-primary text-white'
                  : 'bg-white border border-border text-text-secondary hover:bg-surface'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {loading ? (
          <div className="p-6 sm:p-12 text-center">
            <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-text-secondary mt-2 sm:mt-3">Loading...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="p-6 sm:p-12 text-center text-text-secondary">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface">
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Name</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Phone</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Role</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Joined</th>
                  <th className="text-left py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-text-secondary">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-border hover:bg-surface/50">
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <div className="flex items-center gap-3">
                        {user.avatar_url ? (
                          <img src={user.avatar_url} alt="" className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover" />
                        ) : (
                          <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-heading font-bold text-primary">
                              {user.full_name?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-text-primary text-sm">{user.full_name || 'Anonymous'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm text-text-secondary">{user.phone || '-'}</td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        user.role === 'admin' ? 'bg-error/20 text-error' :
                        user.role === 'seller' ? 'bg-primary/20 text-primary' :
                        'bg-info/20 text-info'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4 text-sm text-text-secondary">
                      {new Date(user.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-2.5 sm:py-3 px-3 sm:px-4">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="px-2 py-1 text-sm border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                      >
                        <option value="buyer">Buyer</option>
                        <option value="seller">Seller</option>
                        <option value="admin">Admin</option>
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
