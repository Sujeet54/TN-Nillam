import { create } from 'zustand'

interface FilterState {
  propertyType: string[]
  priceMin: number | null
  priceMax: number | null
  areaMin: number | null
  areaMax: number | null
  areaUnit: string
  district: string
  taluk: string
  shape: string
  facing: string
  setPropertyType: (types: string[]) => void
  setPriceRange: (min: number | null, max: number | null) => void
  setAreaRange: (min: number | null, max: number | null) => void
  setAreaUnit: (unit: string) => void
  setDistrict: (district: string) => void
  setTaluk: (taluk: string) => void
  setShape: (shape: string) => void
  setFacing: (facing: string) => void
  clearAll: () => void
  hasActiveFilters: () => boolean
}

export const useFilterStore = create<FilterState>((set, get) => ({
  propertyType: [],
  priceMin: null,
  priceMax: null,
  areaMin: null,
  areaMax: null,
  areaUnit: 'cent',
  district: '',
  taluk: '',
  shape: '',
  facing: '',

  setPropertyType: (types) => set({ propertyType: types }),
  setPriceRange: (min, max) => set({ priceMin: min, priceMax: max }),
  setAreaRange: (min, max) => set({ areaMin: min, areaMax: max }),
  setAreaUnit: (unit) => set({ areaUnit: unit }),
  setDistrict: (district) => set({ district }),
  setTaluk: (taluk) => set({ taluk }),
  setShape: (shape) => set({ shape }),
  setFacing: (facing) => set({ facing }),

  clearAll: () => set({
    propertyType: [],
    priceMin: null,
    priceMax: null,
    areaMin: null,
    areaMax: null,
    areaUnit: 'cent',
    district: '',
    taluk: '',
    shape: '',
    facing: '',
  }),

  hasActiveFilters: () => {
    const s = get()
    return (
      s.propertyType.length > 0 ||
      s.priceMin !== null ||
      s.priceMax !== null ||
      s.areaMin !== null ||
      s.areaMax !== null ||
      s.district !== '' ||
      s.taluk !== '' ||
      s.shape !== '' ||
      s.facing !== ''
    )
  },
}))
