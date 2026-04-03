import { useState } from 'react'
import { useFilterStore } from '../../store/filterStore'
import { TN_DISTRICTS, PROPERTY_TYPES, SHAPES, FACING_DIRECTIONS } from '../../lib/constants'
import { AREA_UNITS } from '../../lib/converters'
import { Filter, X } from 'lucide-react'

export default function MapFilters() {
  const {
    propertyType, priceMin, priceMax, areaMin, areaMax, areaUnit,
    district, taluk, shape, facing,
    setPropertyType, setPriceRange, setAreaRange, setAreaUnit,
    setDistrict, setTaluk, setShape, setFacing, clearAll, hasActiveFilters,
  } = useFilterStore()

  const [open, setOpen] = useState(false)

  const toggleType = (type: string) => {
    if (propertyType.includes(type)) {
      setPropertyType(propertyType.filter((t) => t !== type))
    } else {
      setPropertyType([...propertyType, type])
    }
  }

  return (
    <>
      {/* Mobile Filter Button */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed bottom-6 left-6 z-40 flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 bg-primary text-white rounded-full shadow-lg hover:bg-primary-dark transition-colors"
      >
        <Filter size={18} />
        Filters
        {hasActiveFilters() && (
          <span className="w-5 h-5 bg-accent text-white text-xs rounded-full flex items-center justify-center">!</span>
        )}
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Filter Panel */}
      <div className={`
        fixed lg:relative top-0 left-0 h-full lg:h-auto z-50 lg:z-auto
        w-72 sm:w-80 lg:w-72 bg-white lg:bg-transparent
        transform transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        overflow-y-auto
      `}>
        <div className="p-3 sm:p-4 lg:p-0 lg:mt-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 lg:hidden">
            <h3 className="text-base sm:text-lg font-heading font-semibold text-text-primary">Filters</h3>
            <button onClick={() => setOpen(false)} className="p-1">
              <X size={20} />
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-border p-3 sm:p-4 space-y-4 sm:space-y-5">
            {/* Property Type */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-text-primary mb-1.5 sm:mb-2">Property Type</label>
              <div className="space-y-2">
                {PROPERTY_TYPES.map((pt) => (
                  <label key={pt.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={propertyType.includes(pt.value)}
                      onChange={() => toggleType(pt.value)}
                      className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                    />
                    <span className="text-sm text-text-secondary">{pt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-text-primary mb-1.5 sm:mb-2">Price Range (₹)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={priceMin ?? ''}
                  onChange={(e) => setPriceRange(e.target.value ? Number(e.target.value) : null, priceMax)}
                  placeholder="Min"
                  className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                />
                <input
                  type="number"
                  value={priceMax ?? ''}
                  onChange={(e) => setPriceRange(priceMin, e.target.value ? Number(e.target.value) : null)}
                  placeholder="Max"
                  className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                />
              </div>
            </div>

            {/* Area Range */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-text-primary mb-1.5 sm:mb-2">Area Range</label>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <input
                  type="number"
                  value={areaMin ?? ''}
                  onChange={(e) => setAreaRange(e.target.value ? Number(e.target.value) : null, areaMax)}
                  placeholder="Min"
                  className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                />
                <input
                  type="number"
                  value={areaMax ?? ''}
                  onChange={(e) => setAreaRange(areaMin, e.target.value ? Number(e.target.value) : null)}
                  placeholder="Max"
                  className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                />
              </div>
              <select
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value)}
                className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                {AREA_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>{u.label}</option>
                ))}
              </select>
            </div>

            {/* District */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-text-primary mb-1.5 sm:mb-2">District</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                <option value="">All Districts</option>
                {TN_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Taluk */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-text-primary mb-1.5 sm:mb-2">Taluk</label>
              <input
                type="text"
                value={taluk}
                onChange={(e) => setTaluk(e.target.value)}
                placeholder="Enter taluk"
                className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              />
            </div>

            {/* Shape */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-text-primary mb-1.5 sm:mb-2">Shape</label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value)}
                className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                <option value="">Any Shape</option>
                {SHAPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Facing */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-text-primary mb-1.5 sm:mb-2">Facing Direction</label>
              <select
                value={facing}
                onChange={(e) => setFacing(e.target.value)}
                className="w-full px-2.5 sm:px-3 py-2 sm:py-2.5 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                <option value="">Any Direction</option>
                {FACING_DIRECTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            {/* Clear All */}
            {hasActiveFilters() && (
              <button
                onClick={clearAll}
                className="w-full py-2 text-sm text-primary border border-primary rounded-lg hover:bg-primary/5 transition-colors font-medium"
              >
                Clear All Filters
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
