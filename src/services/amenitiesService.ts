import { supabase } from '../lib/supabase'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

export const amenitiesService = {
  async fetchAmenities(lat: number, lng: number, radius: number = 5000) {
    const categories = [
      { key: 'education', types: ['school', 'college', 'university'] },
      { key: 'healthcare', types: ['hospital', 'clinic', 'pharmacy'] },
      { key: 'transport', types: ['bus', 'railway', 'transit'] },
      { key: 'commercial', types: ['bank', 'atm', 'shopping', 'market'] },
      { key: 'fuel', types: ['fuel', 'gas_station'] },
      { key: 'religious', types: ['place_of_worship', 'temple', 'church', 'mosque'] },
    ]

    const allAmenities: any[] = []

    for (const category of categories) {
      for (const type of category.types) {
        try {
          const response = await fetch(
            `https://api.mapbox.com/search/searchbox/v1/category/${type}?proximity=${lng},${lat}&distance=${radius}&access_token=${MAPBOX_TOKEN}&limit=10`
          )
          const data = await response.json()

          if (data.features) {
            for (const feature of data.features) {
              const distance = feature.properties?.distance || 0
              allAmenities.push({
                amenity_type: category.key,
                amenity_name: feature.properties?.name || feature.properties?.full_address || 'Unknown',
                distance_meters: Math.round(distance),
                latitude: feature.geometry?.coordinates?.[1] || null,
                longitude: feature.geometry?.coordinates?.[0] || null,
              })
            }
          }
        } catch (err) {
          console.error(`Failed to fetch ${type} amenities:`, err)
        }
      }
    }

    allAmenities.sort((a, b) => a.distance_meters - b.distance_meters)
    return allAmenities.slice(0, 30)
  },

  async saveAmenities(propertyId: string, amenities: any[]) {
    if (amenities.length === 0) return

    const records = amenities.map((a) => ({
      property_id: propertyId,
      amenity_type: a.amenity_type,
      amenity_name: a.amenity_name,
      distance_meters: a.distance_meters,
      latitude: a.latitude,
      longitude: a.longitude,
    }))

    await supabase.from('property_amenities').insert(records)
  },
}
