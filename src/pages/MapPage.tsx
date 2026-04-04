import { useState, useEffect, useCallback } from 'react'
import Map, { Marker, Popup, NavigationControl } from 'react-map-gl/mapbox'
import { useFilterStore } from '../store/filterStore'
import { propertyService } from '../services/propertyService'
import { formatPrice, convertArea } from '../lib/converters'
import { MAP_STYLE_SATELLITE, MAP_STYLE_STREETS, TN_CENTER, TN_DEFAULT_ZOOM } from '../lib/mapbox'
import type { PropertyWithImages } from '../types'
import { Link } from 'react-router-dom'
import MapFilters from '../components/map/MapFilters'

export default function MapPage() {
  const {
    propertyType, priceMin, priceMax, areaMin, areaMax, areaUnit,
    district, taluk, shape, facing,
  } = useFilterStore()

  const [allProperties, setAllProperties] = useState<PropertyWithImages[]>([])
  const [properties, setProperties] = useState<PropertyWithImages[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProperty, setSelectedProperty] = useState<PropertyWithImages | null>(null)
  const [mapStyle, setMapStyle] = useState(MAP_STYLE_SATELLITE)
  const [viewState, setViewState] = useState({
    latitude: TN_CENTER[1],
    longitude: TN_CENTER[0],
    zoom: TN_DEFAULT_ZOOM,
  })

  useEffect(() => {
    loadAllProperties()
  }, [])

  const loadAllProperties = async () => {
    setLoading(true)
    try {
      const data = await propertyService.getApprovedProperties()
      setAllProperties(data)
    } catch (err) {
      console.error('Failed to load properties:', err)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = useCallback(() => {
    let filtered = [...allProperties]

    if (propertyType.length > 0) {
      filtered = filtered.filter((p: PropertyWithImages) => propertyType.includes(p.property_type))
    }
    if (district) {
      filtered = filtered.filter((p: PropertyWithImages) => p.district === district)
    }
    if (taluk) {
      filtered = filtered.filter((p: PropertyWithImages) => p.taluk?.toLowerCase().includes(taluk.toLowerCase()))
    }
    if (shape) {
      filtered = filtered.filter((p: PropertyWithImages) => p.shape === shape)
    }
    if (facing) {
      filtered = filtered.filter((p: PropertyWithImages) => p.facing_direction === facing)
    }
    if (priceMin !== null) {
      filtered = filtered.filter((p: PropertyWithImages) => p.price >= priceMin)
    }
    if (priceMax !== null) {
      filtered = filtered.filter((p: PropertyWithImages) => p.price <= priceMax)
    }
    if (areaMin !== null) {
      filtered = filtered.filter((p: PropertyWithImages) => {
        const valInUnit = convertArea(p.area_value, p.area_unit, areaUnit)
        return valInUnit >= areaMin
      })
    }
    if (areaMax !== null) {
      filtered = filtered.filter((p: PropertyWithImages) => {
        const valInUnit = convertArea(p.area_value, p.area_unit, areaUnit)
        return valInUnit <= areaMax
      })
    }

    setProperties(filtered)
  }, [allProperties, propertyType, district, taluk, shape, facing, priceMin, priceMax, areaMin, areaMax, areaUnit])

  useEffect(() => {
    applyFilters()
  }, [applyFilters])

  return (
    <div className="relative h-[calc(100vh-64px)]">
      {/* Desktop Filter Panel */}
      <div className="absolute top-4 left-4 z-20 hidden lg:block">
        <MapFilters />
      </div>

      {/* Mobile Filter Panel */}
      <MapFilters />

      <Map
        {...viewState}
        onMove={(e) => setViewState(e.viewState)}
        style={{ width: '100%', height: '100%' }}
        mapStyle={mapStyle}
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_ACCESS_TOKEN}
      >
        <NavigationControl position="top-right" />

        {/* Style Toggle */}
        <div className="absolute top-4 right-4 sm:right-16 z-10 flex gap-2">
          <button
            onClick={() => setMapStyle(MAP_STYLE_SATELLITE)}
            className={`px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg font-medium transition-colors ${
              mapStyle === MAP_STYLE_SATELLITE
                ? 'bg-primary text-white'
                : 'bg-white text-text-primary shadow'
            }`}
          >
            Satellite
          </button>
          <button
            onClick={() => setMapStyle(MAP_STYLE_STREETS)}
            className={`px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg font-medium transition-colors ${
              mapStyle === MAP_STYLE_STREETS
                ? 'bg-primary text-white'
                : 'bg-white text-text-primary shadow'
            }`}
          >
            Streets
          </button>
        </div>

        {/* Property Count */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
          <div className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white rounded-lg shadow text-xs sm:text-sm font-medium text-text-primary">
            {loading ? 'Loading...' : `${properties.length} properties found`}
          </div>
        </div>

        {/* Property Markers */}
        {!loading && properties.map((property) => (
          <Marker
            key={property.id}
            latitude={property.latitude}
            longitude={property.longitude}
            onClick={(e) => {
              e.originalEvent.stopPropagation()
              setSelectedProperty(property)
            }}
          >
            <div className="relative cursor-pointer group">
              <div className="w-3 h-3 sm:w-4 sm:h-4 bg-marker-red rounded-full border-2 border-white shadow-lg group-hover:scale-125 transition-transform" />
              <div className="absolute inset-0 w-3 h-3 sm:w-4 sm:h-4 bg-marker-red rounded-full opacity-50 marker-pulse" />
            </div>
          </Marker>
        ))}

        {/* Popup */}
        {selectedProperty && (
          <Popup
            latitude={selectedProperty.latitude}
            longitude={selectedProperty.longitude}
            onClose={() => setSelectedProperty(null)}
            closeButton={true}
            closeOnClick={false}
            maxWidth="280px"
          >
            <div className="p-2">
              {selectedProperty.images.length > 0 && (
                <img
                  src={selectedProperty.images.find((i) => i.is_primary)?.image_url || selectedProperty.images[0].image_url}
                  alt={selectedProperty.title}
                  className="w-full h-28 sm:h-32 object-cover rounded-lg mb-2"
                />
              )}
              <h3 className="font-heading font-semibold text-text-primary text-sm truncate">
                {selectedProperty.title}
              </h3>
              <p className="text-primary font-bold text-sm sm:text-base mt-1">
                {formatPrice(selectedProperty.price)}
              </p>
              <p className="text-text-secondary text-xs mt-0.5">
                {selectedProperty.area_value} {selectedProperty.area_unit}
              </p>
              <p className="text-text-muted text-xs capitalize mt-0.5">
                {selectedProperty.property_type.replace('_', ' ')} • {selectedProperty.district}
              </p>
              <Link
                to={`/property/${selectedProperty.id}`}
                className="block mt-2 text-center text-sm text-primary font-medium hover:underline"
              >
                View Details →
              </Link>
            </div>
          </Popup>
        )}
      </Map>

      {/* Property List Sidebar (Desktop) */}
      <div className="absolute top-4 right-4 bottom-4 w-72 sm:w-80 bg-white rounded-xl shadow-lg overflow-hidden hidden lg:flex flex-col z-10">
        <div className="p-4 border-b border-border">
          <h3 className="font-heading font-semibold text-text-primary">
            {properties.length} Properties
          </h3>
          {loading && <p className="text-sm text-text-muted mt-1">Loading...</p>}
        </div>
        <div className="flex-1 overflow-y-auto">
          {properties.map((property) => (
            <button
              key={property.id}
              onClick={() => setSelectedProperty(property)}
              className="w-full text-left p-4 border-b border-border hover:bg-surface transition-colors"
            >
              {property.images.length > 0 && (
                <img
                  src={property.images.find((i) => i.is_primary)?.image_url || property.images[0].image_url}
                  alt={property.title}
                  className="w-full h-28 object-cover rounded-lg mb-2"
                />
              )}
              <h4 className="font-medium text-text-primary text-sm truncate">{property.title}</h4>
              <p className="text-primary font-bold text-sm mt-1">{formatPrice(property.price)}</p>
              <p className="text-text-secondary text-xs">
                {property.area_value} {property.area_unit} • {property.district}
              </p>
            </button>
          ))}
          {!loading && properties.length === 0 && (
            <div className="p-8 text-center text-text-secondary">
              <p>No properties match your filters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
