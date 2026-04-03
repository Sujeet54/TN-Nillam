import { useState, useCallback, useRef } from 'react'
import type { MapRef } from 'react-map-gl/mapbox'

interface UseMapReturn {
  mapRef: React.RefObject<MapRef | null>
  bounds: { swLat: number; swLng: number; neLat: number; neLng: number } | null
  currentZoom: number
  onMapLoad: () => void
  onMapMoveEnd: () => void
}

export function useMap(): UseMapReturn {
  const mapRef = useRef<MapRef>(null)
  const [bounds, setBounds] = useState<{ swLat: number; swLng: number; neLat: number; neLng: number } | null>(null)
  const [currentZoom, setCurrentZoom] = useState(7)

  const updateBounds = useCallback(() => {
    if (!mapRef.current) return
    const b = mapRef.current.getBounds()
    if (!b) return
    setBounds({
      swLat: b.getSouthWest().lat,
      swLng: b.getSouthWest().lng,
      neLat: b.getNorthEast().lat,
      neLng: b.getNorthEast().lng,
    })
    setCurrentZoom(mapRef.current.getZoom())
  }, [])

  const onMapLoad = useCallback(() => {
    updateBounds()
  }, [updateBounds])

  const onMapMoveEnd = useCallback(() => {
    updateBounds()
  }, [updateBounds])

  return {
    mapRef: mapRef as React.RefObject<MapRef | null>,
    bounds,
    currentZoom,
    onMapLoad,
    onMapMoveEnd,
  }
}
