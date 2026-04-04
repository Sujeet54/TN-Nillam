import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'

export default function Header() {
  const { user, signOut } = useAuthStore()
  const { setToast } = useUIStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    setToast({ message: 'Signed out successfully', type: 'info' })
  }

  const dashboardLink = user?.role === 'admin' ? '/admin/dashboard' : user?.role === 'seller' ? '/seller/dashboard' : null

  return (
    <header className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl font-heading font-bold text-primary">TN Nillam</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-text-primary hover:text-primary transition-colors font-medium">
              Home
            </Link>
            <Link to="/map" className="text-text-primary hover:text-primary transition-colors font-medium">
              Buy
            </Link>
            <Link to="/sell" className="text-text-primary hover:text-primary transition-colors font-medium">
              Sell
            </Link>
            <Link to="/area-converter" className="text-text-primary hover:text-primary transition-colors font-medium">
              Area Converter
            </Link>
          </nav>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                {dashboardLink && (
                  <Link
                    to={dashboardLink}
                    className="px-4 py-2 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-primary hover:text-white transition-colors"
                  >
                    Dashboard
                  </Link>
                )}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2"
                  >
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-heading font-bold text-primary">
                          {user.full_name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-border py-2">
                      <Link
                        to="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm text-text-primary hover:bg-surface"
                      >
                        Profile
                      </Link>
                      {user.role === 'buyer' && (
                        <Link
                          to="/buyer/inquiries"
                          onClick={() => setUserMenuOpen(false)}
                          className="block px-4 py-2 text-sm text-text-primary hover:bg-surface"
                        >
                          My Inquiries
                        </Link>
                      )}
                      {user.role === 'seller' && (
                        <>
                          <Link
                            to="/seller/dashboard"
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-4 py-2 text-sm text-text-primary hover:bg-surface"
                          >
                            Seller Dashboard
                          </Link>
                          <Link
                            to="/seller/inquiries"
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-4 py-2 text-sm text-text-primary hover:bg-surface"
                          >
                            Buyer Inquiries
                          </Link>
                        </>
                      )}
                      <button
                        onClick={() => { setUserMenuOpen(false); handleSignOut() }}
                        className="block w-full text-left px-4 py-2 text-sm text-error hover:bg-surface"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-text-primary hover:text-primary transition-colors">
                  Sign In
                </Link>
                <Link to="/signup" className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-dark transition-colors">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2"
          >
            <svg className="w-6 h-6 text-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col gap-3">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-text-primary hover:text-primary font-medium py-2">
                Home
              </Link>
              <Link to="/map" onClick={() => setMobileMenuOpen(false)} className="text-text-primary hover:text-primary font-medium py-2">
                Buy
              </Link>
              <Link to="/sell" onClick={() => setMobileMenuOpen(false)} className="text-text-primary hover:text-primary font-medium py-2">
                Sell
              </Link>
              <Link to="/area-converter" onClick={() => setMobileMenuOpen(false)} className="text-text-primary hover:text-primary font-medium py-2">
                Area Converter
              </Link>
              <div className="border-t border-border pt-3">
                {user ? (
                  <>
                    {dashboardLink && (
                      <Link to={dashboardLink} onClick={() => setMobileMenuOpen(false)} className="block text-primary font-medium py-2">
                        Dashboard
                      </Link>
                    )}
                    <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="block text-text-primary font-medium py-2">
                      Profile
                    </Link>
                    {user.role === 'buyer' && (
                      <Link to="/buyer/inquiries" onClick={() => setMobileMenuOpen(false)} className="block text-text-primary font-medium py-2">
                        My Inquiries
                      </Link>
                    )}
                    {user.role === 'seller' && (
                      <>
                        <Link to="/seller/dashboard" onClick={() => setMobileMenuOpen(false)} className="block text-text-primary font-medium py-2">
                          Seller Dashboard
                        </Link>
                        <Link to="/seller/inquiries" onClick={() => setMobileMenuOpen(false)} className="block text-text-primary font-medium py-2">
                          Buyer Inquiries
                        </Link>
                      </>
                    )}
                    <button onClick={() => { setMobileMenuOpen(false); handleSignOut() }} className="block text-error font-medium py-2">
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="flex gap-3">
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 border border-border rounded-lg text-text-primary font-medium">
                      Sign In
                    </Link>
                    <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="flex-1 text-center py-2 bg-primary text-white rounded-lg font-medium">
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
