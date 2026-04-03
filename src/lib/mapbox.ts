import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

export const TN_CENTER: [number, number] = [78.6569, 11.1271]
export const TN_DEFAULT_ZOOM = 7

export const MAP_STYLE_SATELLITE = 'mapbox://styles/mapbox/satellite-streets-v12'
export const MAP_STYLE_STREETS = 'mapbox://styles/mapbox/streets-v12'

export const AMENITY_CATEGORIES = [
  { key: 'education', label: 'Education', icon: '🎓' },
  { key: 'healthcare', label: 'Healthcare', icon: '🏥' },
  { key: 'transport', label: 'Transport', icon: '🚌' },
  { key: 'commercial', label: 'Commercial', icon: '🏪' },
  { key: 'fuel', label: 'Fuel', icon: '⛽' },
  { key: 'religious', label: 'Religious', icon: '🛕' },
]

export const AMENITY_RADIUS_METERS = 5000

export const mapbox = mapboxgl
