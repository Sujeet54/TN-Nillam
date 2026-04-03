import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import { propertyService } from '../services/propertyService'
import { TN_DISTRICTS, PROPERTY_TYPES, SHAPES, FACING_DIRECTIONS } from '../lib/constants'
import { AREA_UNITS, PRICE_UNITS } from '../lib/converters'
import { extractCoordinatesFromGoogleMaps } from '../lib/googleMapsParser'
import VoiceInput from '../components/common/VoiceInput'
import ImageUpload from '../components/common/ImageUpload'
import DocumentUpload from '../components/common/DocumentUpload'
import browserImageCompression from 'browser-image-compression'

const STEPS = [
  'Basic Info',
  'Location',
  'Pricing',
  'Area',
  'Details',
  'Images',
  'Documents',
  'Review',
]

interface FormData {
  title: string
  description: string
  property_type: string
  price: string
  price_unit: string
  area_value: string
  area_unit: string
  shape: string
  facing_direction: string
  latitude: string
  longitude: string
  address: string
  district: string
  taluk: string
  village: string
  google_maps_link: string
  dtcp_number: string
  rera_number: string
  images: File[]
  documents: { file: File; type: string }[]
}

const initialFormData: FormData = {
  title: '',
  description: '',
  property_type: '',
  price: '',
  price_unit: 'total',
  area_value: '',
  area_unit: 'cent',
  shape: '',
  facing_direction: '',
  latitude: '',
  longitude: '',
  address: '',
  district: '',
  taluk: '',
  village: '',
  google_maps_link: '',
  dtcp_number: '',
  rera_number: '',
  images: [],
  documents: [],
}

export default function ListingFormPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { setToast } = useUIStore()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(initialFormData)
  const [submitting, setSubmitting] = useState(false)
  const [voiceLang, setVoiceLang] = useState<'en-IN' | 'ta-IN'>('en-IN')

  if (!user) {
    navigate('/login')
    return null
  }

  const updateField = useCallback(<K extends keyof FormData>(field: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }, [])

  const handleGoogleMapsLink = useCallback((url: string) => {
    updateField('google_maps_link', url)
    const coords = extractCoordinatesFromGoogleMaps(url)
    if (coords) {
      updateField('latitude', coords.lat.toString())
      updateField('longitude', coords.lng.toString())
    }
  }, [updateField])

  const canProceed = useCallback((): boolean => {
    switch (step) {
      case 0: return form.property_type !== '' && form.title.length >= 10 && form.description.length >= 50
      case 1: return form.district !== '' && form.address.length >= 10 && form.latitude !== '' && form.longitude !== ''
      case 2: return form.price !== '' && parseFloat(form.price) > 0 && form.price_unit !== ''
      case 3: return form.area_value !== '' && parseFloat(form.area_value) > 0 && form.area_unit !== ''
      case 4: return form.shape !== '' && form.facing_direction !== ''
      case 5: return form.images.length >= 1 && form.images.length <= 4
      case 6: return true
      case 7: return true
      default: return false
    }
  }, [step, form])

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const propertyData = {
        seller_id: user.id,
        title: form.title,
        description: form.description,
        property_type: form.property_type as any,
        price: parseFloat(form.price),
        price_unit: form.price_unit,
        area_value: parseFloat(form.area_value),
        area_unit: form.area_unit,
        shape: form.shape,
        facing_direction: form.facing_direction,
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        address: form.address,
        district: form.district,
        taluk: form.taluk,
        village: form.village,
        google_maps_link: form.google_maps_link,
        dtcp_number: form.dtcp_number,
        rera_number: form.rera_number,
        status: 'pending' as const,
        rejection_reason: '',
      }

      const property = await propertyService.createProperty(propertyData)

      for (let i = 0; i < form.images.length; i++) {
        const compressed = await browserImageCompression(form.images[i], {
          maxSizeMB: 1,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          fileType: 'image/webp',
        })
        await propertyService.uploadImage(property.id, compressed, i === 0)
      }

      for (const doc of form.documents) {
        await propertyService.uploadDocument(property.id, doc.file, doc.type)
      }

      setToast({ message: 'Property submitted for review!', type: 'success' })
      navigate('/seller/dashboard')
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to submit property', type: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-5">
            <h3 className="text-lg font-heading font-semibold text-text-primary">Basic Information</h3>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Property Type *</label>
              <div className="grid grid-cols-3 gap-3">
                {PROPERTY_TYPES.map((pt: { value: string; label: string }) => (
                  <button
                    key={pt.value}
                    type="button"
                    onClick={() => updateField('property_type', pt.value)}
                    className={`p-4 rounded-lg border-2 text-center transition-colors ${
                      form.property_type === pt.value
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-border text-text-secondary hover:border-primary/30'
                    }`}
                  >
                    <p className="font-medium">{pt.label}</p>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Title *</label>
              <VoiceInput
                value={form.title}
                onChange={(v: string) => updateField('title', v)}
                language={voiceLang}
                placeholder="e.g., 2400 sqft Residential Plot in Anna Nagar"
              />
              <p className="text-xs text-text-muted mt-1">{form.title.length}/200 characters</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Description *</label>
              <VoiceInput
                value={form.description}
                onChange={(v: string) => updateField('description', v)}
                language={voiceLang}
                placeholder="Describe your property in detail..."
                multiline
                rows={5}
              />
              <p className="text-xs text-text-muted mt-1">{form.description.length}/5000 characters</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm text-text-secondary">Voice Language:</span>
              <button
                type="button"
                onClick={() => setVoiceLang(voiceLang === 'en-IN' ? 'ta-IN' : 'en-IN')}
                className="px-3 py-1 text-sm bg-surface rounded-lg border border-border hover:border-primary/30 transition-colors"
              >
                {voiceLang === 'en-IN' ? 'English' : 'தமிழ் (Tamil)'}
              </button>
            </div>
          </div>
        )

      case 1:
        return (
          <div className="space-y-5">
            <h3 className="text-lg font-heading font-semibold text-text-primary">Location</h3>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">District *</label>
              <select
                value={form.district}
                onChange={(e) => updateField('district', e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                <option value="">Select District</option>
                {TN_DISTRICTS.map((d: string) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Taluk *</label>
                <input
                  type="text"
                  value={form.taluk}
                  onChange={(e) => updateField('taluk', e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="Taluk name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Village/Ward *</label>
                <input
                  type="text"
                  value={form.village}
                  onChange={(e) => updateField('village', e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="Village or ward name"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Full Address *</label>
              <VoiceInput
                value={form.address}
                onChange={(v: string) => updateField('address', v)}
                language={voiceLang}
                placeholder="Street, area, landmark..."
                multiline
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Google Maps Link</label>
              <input
                type="url"
                value={form.google_maps_link}
                onChange={(e) => handleGoogleMapsLink(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                placeholder="https://maps.google.com/..."
              />
              <p className="text-xs text-text-muted mt-1">Paste a Google Maps link to auto-fill coordinates</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Latitude *</label>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(e) => updateField('latitude', e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="e.g., 13.0827"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Longitude *</label>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(e) => updateField('longitude', e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  placeholder="e.g., 80.2707"
                />
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-5">
            <h3 className="text-lg font-heading font-semibold text-text-primary">Pricing</h3>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Total Price (₹) *</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none text-xl sm:text-2xl font-heading"
                placeholder="Enter price in ₹"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Price Unit</label>
              <select
                value={form.price_unit}
                onChange={(e) => updateField('price_unit', e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                {PRICE_UNITS.map((pu: { value: string; label: string }) => (
                  <option key={pu.value} value={pu.value}>{pu.label}</option>
                ))}
              </select>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-5">
            <h3 className="text-lg font-heading font-semibold text-text-primary">Area</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Area Value *</label>
                <input
                  type="number"
                  step="any"
                  value={form.area_value}
                  onChange={(e) => updateField('area_value', e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none text-xl sm:text-2xl font-heading"
                  placeholder="Enter area"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Unit *</label>
                <select
                  value={form.area_unit}
                  onChange={(e) => updateField('area_unit', e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                >
                  {AREA_UNITS.map((au: { value: string; label: string }) => (
                    <option key={au.value} value={au.value}>{au.label}</option>
                  ))}
                </select>
              </div>
            </div>
            {form.area_value && parseFloat(form.area_value) > 0 && (
              <div className="bg-surface rounded-lg p-4">
                <p className="text-sm font-medium text-text-primary mb-3">Converted to other units:</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {AREA_UNITS.filter((u: { value: string; label: string }) => u.value !== form.area_unit).map((unit: { value: string; label: string }) => {
                    const converted = parseFloat(form.area_value) * getConversionRate(form.area_unit, unit.value)
                    return (
                      <div key={unit.value} className="flex justify-between">
                        <span className="text-text-secondary">{unit.label}:</span>
                        <span className="font-medium text-text-primary">{converted.toLocaleString('en-IN', { maximumFractionDigits: 4 })}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )

      case 4:
        return (
          <div className="space-y-5">
            <h3 className="text-lg font-heading font-semibold text-text-primary">Property Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Shape *</label>
                <select
                  value={form.shape}
                  onChange={(e) => updateField('shape', e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                >
                  <option value="">Select Shape</option>
                  {SHAPES.map((s: string) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">Facing Direction *</label>
                <select
                  value={form.facing_direction}
                  onChange={(e) => updateField('facing_direction', e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                >
                  <option value="">Select Direction</option>
                  {FACING_DIRECTIONS.map((f: string) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">DTCP Approval Number (Optional)</label>
              <input
                type="text"
                value={form.dtcp_number}
                onChange={(e) => updateField('dtcp_number', e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                placeholder="Enter DTCP approval number if applicable"
              />
              <p className="text-xs text-text-muted mt-1">Required for approved layouts. Find on your DTCP document.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">RERA Registration Number (Optional)</label>
              <input
                type="text"
                value={form.rera_number}
                onChange={(e) => updateField('rera_number', e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                placeholder="TN/XX/YYYY/NNNNNNN"
              />
              <p className="text-xs text-text-muted mt-1">Format: TN/XX/YYYY/NNNNNNN. Check at tnrera.in</p>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-5">
            <h3 className="text-lg font-heading font-semibold text-text-primary">Property Images</h3>
            <p className="text-xs sm:text-sm text-text-secondary">Upload 1-4 images of your property. First image will be the primary display image.</p>
            <ImageUpload
              images={form.images}
              onChange={(images: File[]) => updateField('images', images)}
              maxImages={4}
            />
          </div>
        )

      case 6:
        return (
          <div className="space-y-5">
            <h3 className="text-lg font-heading font-semibold text-text-primary">Property Documents</h3>
            <p className="text-xs sm:text-sm text-text-secondary">Upload legal documents (Patta, Chitta, Adangal, FMB, etc.). Max 5 documents.</p>
            <DocumentUpload
              documents={form.documents}
              onChange={(documents: { file: File; type: string }[]) => updateField('documents', documents)}
              maxDocuments={5}
            />
          </div>
        )

      case 7:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-heading font-semibold text-text-primary">Review & Submit</h3>
            <div className="space-y-4">
              <ReviewSection title="Basic Info" items={[
                ['Type', form.property_type],
                ['Title', form.title],
                ['Description', form.description.substring(0, 100) + '...'],
              ]} />
              <ReviewSection title="Location" items={[
                ['Address', form.address],
                ['District', form.district],
                ['Taluk', form.taluk],
                ['Village', form.village],
                ['Coordinates', `${form.latitude}, ${form.longitude}`],
              ]} />
              <ReviewSection title="Pricing" items={[
                ['Price', `₹${parseFloat(form.price).toLocaleString('en-IN')}`],
                ['Price Unit', form.price_unit],
              ]} />
              <ReviewSection title="Area" items={[
                ['Area', `${form.area_value} ${form.area_unit}`],
              ]} />
              <ReviewSection title="Details" items={
                [
                  ['Shape', form.shape],
                  ['Facing', form.facing_direction],
                  ...(form.dtcp_number ? [['DTCP', form.dtcp_number] as [string, string]] : []),
                  ...(form.rera_number ? [['RERA', form.rera_number] as [string, string]] : []),
                ]
              } />
              <ReviewSection title="Uploads" items={[
                ['Images', `${form.images.length} image(s)`],
                ['Documents', `${form.documents.length} document(s)`],
              ]} />
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-surface py-4 sm:py-8 px-3 sm:px-4">
      <div className="max-w-3xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-4 sm:mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-text-primary">List Your Property</h2>
            <span className="text-xs sm:text-sm text-text-secondary">Step {step + 1} of {STEPS.length}</span>
          </div>
          <div className="w-full bg-border rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            {STEPS.map((s, i) => (
              <span
                key={s}
                className={`text-xs hidden md:block ${
                  i <= step ? 'text-primary font-medium' : 'text-text-muted'
                }`}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 md:p-8">
          {renderStep()}

          {/* Navigation */}
          <div className="flex justify-between mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-border">
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              disabled={step === 0}
              className="px-4 sm:px-6 py-2.5 sm:py-3 border border-border rounded-lg text-text-primary font-medium hover:bg-surface transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => canProceed() && setStep(step + 1)}
                disabled={!canProceed()}
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 sm:px-8 py-2.5 sm:py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit for Review'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ReviewSection({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <h4 className="font-heading font-semibold text-text-primary mb-3">{title}</h4>
      <div className="space-y-2">
        {items.map(([label, value]) => (
          <div key={label} className="flex justify-between text-sm">
            <span className="text-text-secondary">{label}</span>
            <span className="text-text-primary font-medium text-right max-w-[60%] truncate">{value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function getConversionRate(from: string, to: string): number {
  const rates: Record<string, Record<string, number>> = {
    cent: { cent: 1, ground: 0.0551, acre: 0.01, sqft: 435.6, sqm: 40.4686, hectare: 0.00004047, ankanam: 6.05, guntha: 0.4 },
    ground: { cent: 18.15, ground: 1, acre: 0.0551, sqft: 2400, sqm: 222.967, hectare: 0.000223, ankanam: 33.33, guntha: 2.2 },
    acre: { cent: 100, ground: 18.15, acre: 1, sqft: 43560, sqm: 4046.86, hectare: 0.404686, ankanam: 605, guntha: 40 },
    sqft: { cent: 0.0023, ground: 0.000417, acre: 0.000023, sqft: 1, sqm: 0.0929, hectare: 0.000000093, ankanam: 0.0139, guntha: 0.000918 },
    sqm: { cent: 0.0247, ground: 0.00448, acre: 0.000247, sqft: 10.7639, sqm: 1, hectare: 0.0001, ankanam: 0.1495, guntha: 0.00988 },
    hectare: { cent: 2471.05, ground: 450.75, acre: 2.47105, sqft: 107639.1, sqm: 10000, hectare: 1, ankanam: 14950, guntha: 98.84 },
    ankanam: { cent: 0.1653, ground: 0.03, acre: 0.001653, sqft: 72, sqm: 6.689, hectare: 0.0000669, ankanam: 1, guntha: 0.0066 },
    guntha: { cent: 2.5, ground: 0.4545, acre: 0.025, sqft: 1089, sqm: 101.171, hectare: 0.001012, ankanam: 151.25, guntha: 1 },
  }
  return rates[from]?.[to] || 0
}
