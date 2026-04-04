import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Toast from './components/common/Toast'
import ProtectedRoute from './components/common/ProtectedRoute'
import AdminLayout from './components/admin/AdminLayout'
import HomePage from './pages/HomePage'
import AreaConverterPage from './pages/AreaConverterPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import AuthCallback from './pages/AuthCallback'
import ProfilePage from './pages/ProfilePage'

const MapPage = lazy(() => import('./pages/MapPage'))
const SellPage = lazy(() => import('./pages/SellPage'))
const PropertyDetailPage = lazy(() => import('./pages/PropertyDetailPage'))
const ListingFormPage = lazy(() => import('./pages/ListingFormPage'))
const SellerDashboard = lazy(() => import('./pages/SellerDashboard'))
const SellerInquiriesPage = lazy(() => import('./pages/SellerInquiriesPage'))
const BuyerInquiriesPage = lazy(() => import('./pages/BuyerInquiriesPage'))
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'))
const AdminPropertiesPage = lazy(() => import('./pages/admin/AdminPropertiesPage'))
const AdminInquiriesPage = lazy(() => import('./pages/admin/AdminInquiriesPage'))
const AdminWhatsAppPage = lazy(() => import('./pages/admin/AdminWhatsAppPage'))
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'))

function LoadingFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-surface">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-text-secondary">Loading...</p>
      </div>
    </div>
  )
}

function LazyPage({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingFallback />}>{children}</Suspense>
}

export default function App() {
  const { checkSession } = useAuthStore()

  useEffect(() => {
    checkSession()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/map" element={<LazyPage><MapPage /></LazyPage>} />
          <Route path="/sell" element={<LazyPage><SellPage /></LazyPage>} />
          <Route path="/area-converter" element={<AreaConverterPage />} />
          <Route path="/property/:id" element={<LazyPage><PropertyDetailPage /></LazyPage>} />
          <Route path="/listing" element={
            <ProtectedRoute requiredRole="seller">
              <LazyPage><ListingFormPage /></LazyPage>
            </ProtectedRoute>
          } />
          <Route path="/listing/:id" element={
            <ProtectedRoute requiredRole="seller">
              <LazyPage><ListingFormPage /></LazyPage>
            </ProtectedRoute>
          } />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/profile" element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } />
          <Route path="/seller/dashboard" element={
            <ProtectedRoute requiredRole="seller">
              <LazyPage><SellerDashboard /></LazyPage>
            </ProtectedRoute>
          } />
          <Route path="/seller/inquiries" element={
            <ProtectedRoute requiredRole="seller">
              <LazyPage><SellerInquiriesPage /></LazyPage>
            </ProtectedRoute>
          } />
          <Route path="/buyer/inquiries" element={
            <ProtectedRoute>
              <LazyPage><BuyerInquiriesPage /></LazyPage>
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<LazyPage><AdminDashboardPage /></LazyPage>} />
            <Route path="properties" element={<LazyPage><AdminPropertiesPage /></LazyPage>} />
            <Route path="inquiries" element={<LazyPage><AdminInquiriesPage /></LazyPage>} />
            <Route path="whatsapp-listings" element={<LazyPage><AdminWhatsAppPage /></LazyPage>} />
            <Route path="users" element={<LazyPage><AdminUsersPage /></LazyPage>} />
          </Route>

          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center bg-surface">
              <div className="text-center">
                <h1 className="text-6xl font-heading font-bold text-primary mb-4">404</h1>
                <h2 className="text-2xl font-heading font-semibold text-text-primary mb-2">Page Not Found</h2>
                <p className="text-text-secondary mb-6">The page you're looking for doesn't exist.</p>
                <a href="/" className="px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors">
                  Go Home
                </a>
              </div>
            </div>
          } />
        </Routes>
      </main>
      <Footer />
      <Toast />
    </div>
  )
}
