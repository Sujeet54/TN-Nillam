export const AREA_CONVERSIONS: Record<string, Record<string, number>> = {
  cent: {
    cent: 1,
    ground: 0.0551,
    acre: 0.01,
    sqft: 435.6,
    sqm: 40.4686,
    hectare: 0.00004047,
    ankanam: 6.05,
    guntha: 0.4,
  },
  ground: {
    cent: 18.15,
    ground: 1,
    acre: 0.0551,
    sqft: 2400,
    sqm: 222.967,
    hectare: 0.000223,
    ankanam: 33.33,
    guntha: 2.2,
  },
  acre: {
    cent: 100,
    ground: 18.15,
    acre: 1,
    sqft: 43560,
    sqm: 4046.86,
    hectare: 0.404686,
    ankanam: 605,
    guntha: 40,
  },
  sqft: {
    cent: 0.0023,
    ground: 0.000417,
    acre: 0.000023,
    sqft: 1,
    sqm: 0.0929,
    hectare: 0.000000093,
    ankanam: 0.0139,
    guntha: 0.000918,
  },
  sqm: {
    cent: 0.0247,
    ground: 0.00448,
    acre: 0.000247,
    sqft: 10.7639,
    sqm: 1,
    hectare: 0.0001,
    ankanam: 0.1495,
    guntha: 0.00988,
  },
  hectare: {
    cent: 2471.05,
    ground: 450.75,
    acre: 2.47105,
    sqft: 107639.1,
    sqm: 10000,
    hectare: 1,
    ankanam: 14950,
    guntha: 98.84,
  },
  ankanam: {
    cent: 0.1653,
    ground: 0.03,
    acre: 0.001653,
    sqft: 72,
    sqm: 6.689,
    hectare: 0.0000669,
    ankanam: 1,
    guntha: 0.0066,
  },
  guntha: {
    cent: 2.5,
    ground: 0.4545,
    acre: 0.025,
    sqft: 1089,
    sqm: 101.171,
    hectare: 0.001012,
    ankanam: 151.25,
    guntha: 1,
  },
}

export const AREA_UNITS = [
  { value: 'cent', label: 'Cent' },
  { value: 'ground', label: 'Ground' },
  { value: 'acre', label: 'Acre' },
  { value: 'sqft', label: 'Square Feet' },
  { value: 'sqm', label: 'Square Meter' },
  { value: 'hectare', label: 'Hectare' },
  { value: 'ankanam', label: 'Ankanam' },
  { value: 'guntha', label: 'Guntha' },
]

export const PRICE_UNITS = [
  { value: 'total', label: 'Total Price' },
  { value: 'per_cent', label: 'Per Cent' },
  { value: 'per_ground', label: 'Per Ground' },
  { value: 'per_acre', label: 'Per Acre' },
  { value: 'per_sqft', label: 'Per Sq Ft' },
  { value: 'per_sqm', label: 'Per Sq Meter' },
]

export function convertArea(value: number, fromUnit: string, toUnit: string): number {
  if (!AREA_CONVERSIONS[fromUnit] || !AREA_CONVERSIONS[fromUnit][toUnit]) return 0
  return value * AREA_CONVERSIONS[fromUnit][toUnit]
}

export function formatArea(value: number, unit: string): string {
  if (value >= 1000000) return `${(value / 10000000).toFixed(2)} Cr ${unit}`
  if (value >= 100000) return `${(value / 100000).toFixed(2)} L ${unit}`
  return `${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })} ${unit}`
}

export function formatPrice(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`
  if (value >= 1000) return `₹${(value / 1000).toFixed(2)}K`
  return `₹${value.toLocaleString('en-IN')}`
}
