import { useState } from 'react'
import { AREA_UNITS, convertArea } from '../lib/converters'

export default function AreaConverterPage() {
  const [fromUnit, setFromUnit] = useState('cent')
  const [toUnit, setToUnit] = useState('acre')
  const [fromValue, setFromValue] = useState('1')

  const numValue = parseFloat(fromValue) || 0
  const result = convertArea(numValue, fromUnit, toUnit)

  const swapUnits = () => {
    setFromUnit(toUnit)
    setToUnit(fromUnit)
  }

  return (
    <div className="bg-surface min-h-screen py-6 sm:py-12">
      <div className="max-w-container mx-auto px-3 sm:px-4">
        <div className="text-center mb-4 sm:mb-6 sm:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold text-text-primary">
            Area Converter
          </h1>
          <p className="mt-3 text-text-secondary max-w-lg mx-auto">
            Convert between Tamil Nadu land measurement units instantly
          </p>
        </div>

        {/* Converter */}
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-5 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-6 items-end">
            {/* From */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-text-primary mb-2">From</label>
              <select
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value)}
                className="w-full px-3 sm:px-4 py-3 border border-border rounded-lg mb-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                {AREA_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>{u.label}</option>
                ))}
              </select>
              <input
                type="number"
                value={fromValue}
                onChange={(e) => setFromValue(e.target.value)}
                className="w-full px-3 sm:px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none text-2xl font-heading"
                placeholder="0"
                min="0"
              />
            </div>

            {/* Swap Button */}
            <button
              onClick={swapUnits}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors self-center"
            >
              <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </button>

            {/* To */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-text-primary mb-2">To</label>
              <select
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value)}
                className="w-full px-3 sm:px-4 py-3 border border-border rounded-lg mb-3 focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                {AREA_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>{u.label}</option>
                ))}
              </select>
              <div className="w-full px-3 sm:px-4 py-3 border border-border rounded-lg bg-surface text-2xl font-heading text-text-primary">
                {result.toLocaleString('en-IN', { maximumFractionDigits: 6 })}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Conversion Table */}
        <div className="max-w-3xl mx-auto mt-6 sm:mt-12 bg-white rounded-2xl shadow-lg p-5 sm:p-8">
          <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary mb-4 sm:mb-6">Quick Conversion Reference</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-3 sm:px-4 font-medium text-text-secondary">Unit</th>
                  <th className="text-right py-3 px-3 sm:px-4 font-medium text-text-secondary">Square Feet</th>
                  <th className="text-right py-3 px-3 sm:px-4 font-medium text-text-secondary">Square Meters</th>
                  <th className="text-right py-3 px-3 sm:px-4 font-medium text-text-secondary">Acres</th>
                  <th className="text-right py-3 px-3 sm:px-4 font-medium text-text-secondary">Cents</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { unit: '1 Cent', sqft: '435.6', sqm: '40.47', acre: '0.01', cent: '1' },
                  { unit: '1 Ground', sqft: '2,400', sqm: '222.97', acre: '0.055', cent: '18.15' },
                  { unit: '1 Acre', sqft: '43,560', sqm: '4,046.86', acre: '1', cent: '100' },
                  { unit: '1 Hectare', sqft: '1,07,639', sqm: '10,000', acre: '2.471', cent: '2,471.05' },
                  { unit: '1 Sq Ft', sqft: '1', sqm: '0.093', acre: '0.000023', cent: '0.0023' },
                  { unit: '1 Sq Meter', sqft: '10.764', sqm: '1', acre: '0.000247', cent: '0.0247' },
                  { unit: '1 Ankanam', sqft: '72', sqm: '6.689', acre: '0.00165', cent: '0.165' },
                  { unit: '1 Guntha', sqft: '1,089', sqm: '101.17', acre: '0.025', cent: '2.5' },
                ].map((row, i) => (
                  <tr key={row.unit} className={`border-b border-border ${i % 2 === 0 ? 'bg-surface/50' : ''}`}>
                    <td className="py-3 px-3 sm:px-4 font-medium text-text-primary">{row.unit}</td>
                    <td className="py-3 px-3 sm:px-4 text-right text-text-secondary">{row.sqft}</td>
                    <td className="py-3 px-3 sm:px-4 text-right text-text-secondary">{row.sqm}</td>
                    <td className="py-3 px-3 sm:px-4 text-right text-text-secondary">{row.acre}</td>
                    <td className="py-3 px-3 sm:px-4 text-right text-text-secondary">{row.cent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SEO Content */}
        <div className="max-w-3xl mx-auto mt-6 sm:mt-12 bg-white rounded-2xl shadow-lg p-5 sm:p-8">
          <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary mb-4">
            Land Measurement Units in Tamil Nadu
          </h2>
          <div className="prose prose-sm text-text-secondary space-y-4">
            <p>
              In Tamil Nadu, land is commonly measured in <strong>cents</strong>, <strong>grounds</strong>, and <strong>acres</strong>. 
              Understanding these units is essential for property transactions.
            </p>
            <p>
              <strong>1 Cent</strong> equals 435.6 square feet. It is the most commonly used unit for residential plots in urban areas like Chennai and Coimbatore.
            </p>
            <p>
              <strong>1 Ground</strong> equals 2,400 square feet (approximately 5.5 cents). This unit is widely used in Chennai for residential property measurements.
            </p>
            <p>
              <strong>1 Acre</strong> equals 43,560 square feet or 100 cents. It is the standard unit for larger land parcels, farm lands, and agricultural properties.
            </p>
            <p>
              <strong>Ankanam</strong> is used in certain regions of Tamil Nadu and equals 72 square feet. <strong>Guntha</strong> (1,089 sq ft) is also used in some areas.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
