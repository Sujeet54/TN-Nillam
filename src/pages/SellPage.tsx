import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function SellPage() {
  const { user } = useAuthStore()
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER
  const whatsappMessage = encodeURIComponent(
    `Hi, I want to list my property on TN Nillam.\n\nProperty Type: [Commercial/Residential/Farm Land]\nLocation: [Address/District]\nArea: [Value + Unit]\nPrice: [Amount]\nGoogle Maps Link: [Link]\nMy Name: [Name]\nPhone: [Number]`
  )

  const ctaDestination = user
    ? (user.role === 'seller' ? '/listing' : '/profile')
    : '/login'

  const ctaLabel = user
    ? (user.role === 'seller' ? 'List Your Property' : 'Complete Your Profile')
    : 'Login / Sign Up'

  return (
    <div>
      {/* Hero */}
      <section className="bg-secondary text-white py-16 sm:py-20 md:py-28">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold">
            Sell Your Land with Confidence
          </h1>
          <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-300 max-w-xl mx-auto">
            Discover seamless solutions to maximize your property's value with TN Nillam. Zero brokerage, direct buyer connections.
          </p>
        </div>
      </section>

      {/* Options */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-text-primary text-center mb-3 sm:mb-4">
            Let's Get You Started
          </h2>
          <p className="text-sm sm:text-base text-text-secondary text-center mb-8 sm:mb-12 max-w-lg mx-auto">
            Choose how you'd like to list your property
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
            {/* Option 1: Login to List */}
            <div className="bg-surface rounded-2xl p-6 sm:p-8 border border-border text-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <svg className="w-7 h-7 sm:w-8 sm:h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-heading font-semibold text-text-primary mb-2 sm:mb-3">
                Login to List Properties
              </h3>
              <p className="text-sm text-text-secondary mb-4 sm:mb-6">
                Sign in to access our comprehensive listing form with voice transcription, image upload, and document management.
              </p>
              <Link
                to={ctaDestination}
                className="inline-block px-6 sm:px-8 py-2.5 sm:py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors text-sm sm:text-base"
              >
                {ctaLabel}
              </Link>
            </div>

            {/* Option 2: WhatsApp */}
            <div className="bg-surface rounded-2xl p-6 sm:p-8 border border-border text-center">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <svg className="w-7 h-7 sm:w-8 sm:h-8 text-green-500" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-heading font-semibold text-text-primary mb-2 sm:mb-3">
                List via WhatsApp
              </h3>
              <p className="text-sm text-text-secondary mb-4 sm:mb-6">
                Share your property details on WhatsApp — we'll list it for you. Simple and quick.
              </p>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 sm:px-8 py-2.5 sm:py-3 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 transition-colors text-sm sm:text-base"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 sm:py-16 bg-surface">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-text-primary text-center mb-8 sm:mb-12">
            Why Sell with TN Nillam?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              { title: 'Zero Brokerage', desc: 'No middlemen. Connect directly with buyers.', icon: '💰' },
              { title: 'Voice Transcription', desc: 'Speak your property details in Tamil or English.', icon: '🎤' },
              { title: 'Verified Listings', desc: 'Admin-verified properties build buyer trust.', icon: '✅' },
            ].map((feature) => (
              <div key={feature.title} className="text-center">
                <div className="text-4xl mb-3 sm:mb-4">{feature.icon}</div>
                <h3 className="text-lg font-heading font-semibold text-text-primary mb-2">{feature.title}</h3>
                <p className="text-sm text-text-secondary">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
