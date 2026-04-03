export function extractCoordinatesFromGoogleMaps(url: string): { lat: number; lng: number } | null {
  if (!url) return null

  // Pattern 1: https://maps.google.com/?q=lat,lng
  const qMatch = url.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/)
  if (qMatch) {
    return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) }
  }

  // Pattern 2: https://www.google.com/maps/place/.../@lat,lng,zoom
  const atMatch = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) }
  }

  // Pattern 3: https://maps.google.com/maps?q=lat,lng
  const mapsQMatch = url.match(/maps\?q=(-?\d+\.\d+),(-?\d+\.\d+)/)
  if (mapsQMatch) {
    return { lat: parseFloat(mapsQMatch[1]), lng: parseFloat(mapsQMatch[2]) }
  }

  // Pattern 4: Plain coordinates in URL
  const coordsMatch = url.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/)
  if (coordsMatch) {
    return { lat: parseFloat(coordsMatch[1]), lng: parseFloat(coordsMatch[2]) }
  }

  return null
}

export function isValidGoogleMapsUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.hostname.includes('google.com') || parsed.hostname.includes('goo.gl')
  } catch {
    return false
  }
}
