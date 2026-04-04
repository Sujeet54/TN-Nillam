import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { propertyService } from '../services/propertyService'
import { formatPrice } from '../lib/converters'
import type { PropertyWithImages } from '../types'

export default function HomePage() {
  const [trendingProperties, setTrendingProperties] = useState<PropertyWithImages[]>([])
  const [stats, setStats] = useState({ properties: 0, districts: 0 })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [props] = await Promise.all([
        propertyService.getApprovedProperties(),
      ])
      setTrendingProperties(props.slice(0, 8))
      const districts = new Set(props.map((p) => p.district).filter(Boolean))
      setStats({ properties: props.length, districts: districts.size })
    } catch (err) {
      console.error('Failed to load homepage data:', err)
    }
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-secondary text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(45,125,70,0.3) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(255,140,0,0.2) 0%, transparent 50%)',
          }} />
        </div>
        <div className="relative max-w-container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-24 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div>
              <div className="inline-block px-3 sm:px-4 py-1.5 bg-primary/20 text-primary-light text-xs sm:text-sm font-medium rounded-full mb-4 sm:mb-6">
                Tamil Nadu's Property Marketplace
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold leading-tight">
                Find & Invest in Land{' '}
                <span className="text-primary">Anywhere</span>
              </h1>
              <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-300 max-w-lg">
                Explore verified commercial, residential, and farm land listings with zero brokerage. Direct connections between buyers and sellers across Tamil Nadu.
              </p>

              {/* Search Bar */}
              <div className="mt-6 sm:mt-8 bg-white/10 backdrop-blur-sm rounded-xl p-2 flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center bg-white rounded-lg px-3 sm:px-4">
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 text-text-muted flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search by location, district..."
                    className="w-full px-2 sm:px-3 py-2.5 sm:py-3 bg-transparent text-text-primary placeholder:text-text-muted outline-none text-sm sm:text-base"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        window.location.href = `/map?q=${(e.target as HTMLInputElement).value}`
                      }
                    }}
                  />
                </div>
                <Link
                  to="/map"
                  className="px-6 sm:px-8 py-2.5 sm:py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors text-center text-sm sm:text-base"
                >
                  Explore Map
                </Link>
              </div>

              {/* Quick Stats */}
              <div className="mt-6 sm:mt-8 flex flex-wrap gap-6 sm:gap-8">
                <div>
                  <p className="text-2xl sm:text-3xl font-heading font-bold text-primary">{stats.properties}+</p>
                  <p className="text-xs sm:text-sm text-gray-400">Properties Listed</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-heading font-bold text-primary">{stats.districts}</p>
                  <p className="text-xs sm:text-sm text-gray-400">Districts Covered</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-heading font-bold text-primary">0%</p>
                  <p className="text-xs sm:text-sm text-gray-400">Brokerage Fee</p>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="hidden lg:block relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl blur-3xl" />
              <div className="relative bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/10 rounded-xl p-4 text-center">
                    <p className="text-3xl mb-2">🏢</p>
                    <p className="text-sm font-medium">Commercial</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 text-center">
                    <p className="text-3xl mb-2">🏠</p>
                    <p className="text-sm font-medium">Residential</p>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 text-center col-span-2">
                    <p className="text-3xl mb-2">🌾</p>
                    <p className="text-sm font-medium">Farm Land</p>
                  </div>
                </div>
                <p className="text-center text-sm text-gray-400 mt-4">Zero Brokerage • Verified Listings • Direct Connection</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Properties */}
      {trendingProperties.length > 0 && (
        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-heading font-bold text-text-primary">Trending Properties</h2>
                <p className="text-sm sm:text-base text-text-secondary mt-1">Popular listings on TN Nillam</p>
              </div>
              <Link to="/map" className="text-primary font-medium hover:underline hidden sm:block text-sm sm:text-base">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {trendingProperties.map((property) => (
                <Link
                  key={property.id}
                  to={`/property/${property.id}`}
                  className="group bg-white rounded-xl overflow-hidden border border-border hover:shadow-lg transition-all"
                >
                  {property.images.length > 0 ? (
                    <div className="relative h-44 sm:h-48 overflow-hidden">
                      <img
                        src={property.images.find((i) => i.is_primary)?.image_url || property.images[0].image_url}
                        alt={property.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 sm:top-3 left-2 sm:left-3">
                        <span className="px-2 py-1 bg-primary text-white text-xs font-medium rounded-full capitalize">
                          {property.property_type.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="h-44 sm:h-48 bg-surface flex items-center justify-center">
                      <span className="text-text-muted">No image</span>
                    </div>
                  )}
                  <div className="p-3 sm:p-4">
                    <h3 className="font-heading font-semibold text-text-primary truncate group-hover:text-primary transition-colors text-sm sm:text-base">
                      {property.title}
                    </h3>
                    <p className="text-primary font-bold text-base sm:text-lg mt-1.5 sm:mt-2">
                      {formatPrice(property.price)}
                    </p>
                    <div className="flex items-center justify-between mt-1.5 sm:mt-2 text-xs sm:text-sm text-text-secondary">
                      <span>{property.area_value} {property.area_unit}</span>
                      <span>{property.district}</span>
                    </div>
                    <div className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-border flex items-center justify-between text-xs text-text-muted">
                      <span>{Math.floor((Date.now() - new Date(property.created_at).getTime()) / 86400000)} days ago</span>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          navigator.clipboard.writeText(window.location.origin + `/property/${property.id}`)
                        }}
                        className="text-primary hover:underline"
                      >
                        Share
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-4 sm:mt-6 text-center sm:hidden">
              <Link to="/map" className="text-primary font-medium hover:underline text-sm">
                View All Properties →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Property Types */}
      <section className="py-12 sm:py-16 bg-surface">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-text-primary text-center mb-3 sm:mb-4">
            Browse by Property Type
          </h2>
          <p className="text-sm sm:text-base text-text-secondary text-center mb-8 sm:mb-12 max-w-lg mx-auto">
            Find the perfect property for your needs
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[
              { type: 'commercial', label: 'Commercial Land', desc: 'Plots for business, shops, offices, and commercial complexes', icon: '🏢' },
              { type: 'residential', label: 'Residential Plots', desc: 'Ready-to-build residential sites in prime locations', icon: '🏠' },
              { type: 'farm_land', label: 'Farm Land', desc: 'Estate and farm lands for development and investment', icon: '🌾' },
            ].map((item) => (
              <Link
                key={item.type}
                to={`/map?type=${item.type}`}
                className="group relative overflow-hidden rounded-xl sm:rounded-2xl p-6 sm:p-8 text-white bg-gradient-to-br from-primary to-primary-dark hover:shadow-xl transition-all"
              >
                <div className="relative z-10">
                  <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">{item.icon}</div>
                  <h3 className="text-xl sm:text-2xl font-heading font-semibold mb-2">
                    {item.label}
                  </h3>
                  <p className="text-white/80 text-sm">{item.desc}</p>
                </div>
                <div className="absolute top-0 right-0 w-24 sm:w-32 h-24 sm:h-32 bg-white/10 rounded-full -translate-y-6 sm:-translate-y-8 translate-x-6 sm:translate-x-8 group-hover:scale-150 transition-transform duration-500" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Locations */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-text-primary text-center mb-3 sm:mb-4">
            Popular Locations in Tamil Nadu
          </h2>
          <p className="text-sm sm:text-base text-text-secondary text-center mb-8 sm:mb-12 max-w-lg mx-auto">
            Explore properties in top cities and districts
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { name: 'Chennai', count: 'Metro' },
              { name: 'Coimbatore', count: 'Tier-2' },
              { name: 'Madurai', count: 'Heritage' },
              { name: 'Tiruchirappalli', count: 'Central' },
              { name: 'Salem', count: 'Industrial' },
              { name: 'Tirunelveli', count: 'South' },
              { name: 'Erode', count: 'Trade Hub' },
              { name: 'Vellore', count: 'Growing' },
            ].map((city) => (
              <Link
                key={city.name}
                to={`/map?q=${city.name}`}
                className="group relative overflow-hidden p-4 sm:p-6 bg-surface rounded-xl text-center hover:shadow-md transition-all border border-border hover:border-primary/30"
              >
                <h3 className="font-heading font-semibold text-text-primary group-hover:text-primary transition-colors text-sm sm:text-base">
                  {city.name}
                </h3>
                <p className="text-xs text-text-muted mt-1">{city.count}</p>
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose TN Nillam */}
      <section className="py-12 sm:py-16 bg-surface">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-text-primary text-center mb-8 sm:mb-12">
            Why Choose TN Nillam?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { icon: '🚫', title: 'Zero Brokerage', desc: 'No middlemen fees. Save thousands on every transaction.' },
              { icon: '✅', title: 'Verified Listings', desc: 'Every property is verified by our admin team before going live.' },
              { icon: '🎤', title: 'Voice Listing', desc: 'List your property by speaking in Tamil or English.' },
              { icon: '📱', title: 'WhatsApp Listing', desc: 'Share property details via WhatsApp for quick listing.' },
            ].map((feature) => (
              <div key={feature.title} className="bg-white rounded-xl p-4 sm:p-6 text-center border border-border hover:shadow-md transition-shadow">
                <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">{feature.icon}</div>
                <h3 className="text-base sm:text-lg font-heading font-semibold text-text-primary mb-1.5 sm:mb-2">{feature.title}</h3>
                <p className="text-xs sm:text-sm text-text-secondary">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-14 sm:py-16 lg:py-20 bg-gradient-to-r from-primary to-primary-dark text-white">
        <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold mb-3 sm:mb-4">
            Ready to Sell Your Property?
          </h2>
          <p className="text-base sm:text-lg text-white/80 mb-6 sm:mb-8 max-w-xl mx-auto">
            List your property for free. Zero brokerage. Connect directly with buyers across the globe.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Link
              to="/sell"
              className="px-6 sm:px-8 py-2.5 sm:py-3 bg-white text-primary font-medium rounded-lg hover:bg-gray-100 transition-colors text-center text-sm sm:text-base"
            >
              List Your Property
            </Link>
            <a
              href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER}?text=${encodeURIComponent('Hi, I want to list my property on TN Nillam.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 sm:px-8 py-2.5 sm:py-3 border-2 border-white text-white font-medium rounded-lg hover:bg-white hover:text-primary transition-colors text-center text-sm sm:text-base"
            >
              List via WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
