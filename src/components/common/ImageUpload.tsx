import { useState, useCallback } from 'react'
import { X, Plus } from 'lucide-react'

interface ImageUploadProps {
  images: File[]
  onChange: (images: File[]) => void
  maxImages?: number
}

export default function ImageUpload({ images, onChange, maxImages = 4 }: ImageUploadProps) {
  const [previews, setPreviews] = useState<string[]>([])
  const [primaryIndex, setPrimaryIndex] = useState<number>(0)

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return
    const remaining = maxImages - images.length
    const newFiles = Array.from(files).slice(0, remaining)
    const updatedImages = [...images, ...newFiles]
    onChange(updatedImages)

    newFiles.forEach((file) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreviews((prev) => [...prev, e.target?.result as string])
      }
      reader.readAsDataURL(file)
    })
  }, [images, onChange, maxImages])

  const removeImage = useCallback((index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    onChange(newImages)
    setPreviews((prev) => prev.filter((_, i) => i !== index))
    if (primaryIndex >= newImages.length) {
      setPrimaryIndex(0)
    }
  }, [images, onChange, primaryIndex])

  const setPrimary = useCallback((index: number) => {
    setPrimaryIndex(index)
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-text-primary">
          Upload Images ({images.length}/{maxImages})
        </p>
        {images.length < maxImages && (
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg cursor-pointer hover:bg-primary/20 transition-colors text-sm font-medium">
            <Plus size={16} />
            Add Images
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
          </label>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {previews.map((preview, index) => (
          <div key={index} className="relative group rounded-lg overflow-hidden border-2 border-border">
            <img
              src={preview}
              alt={`Preview ${index + 1}`}
              className="w-full h-32 object-cover"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
            <button
              type="button"
              onClick={() => removeImage(index)}
              className="absolute top-2 right-2 p-1 bg-error text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={14} />
            </button>
            <button
              type="button"
              onClick={() => setPrimary(index)}
              className={`absolute bottom-2 left-2 px-2 py-1 text-xs font-medium rounded transition-opacity ${
                index === primaryIndex
                  ? 'bg-primary text-white opacity-100'
                  : 'bg-white/90 text-text-primary opacity-0 group-hover:opacity-100'
              }`}
            >
              {index === primaryIndex ? 'Primary' : 'Set Primary'}
            </button>
          </div>
        ))}

        {images.length < maxImages && (
          <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors">
            <Plus size={24} className="text-text-muted mb-1" />
            <span className="text-xs text-text-muted">Add Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
          </label>
        )}
      </div>

      {images.length === 0 && (
        <p className="text-sm text-text-muted text-center py-4">
          Upload at least 1 image of your property (max {maxImages})
        </p>
      )}
    </div>
  )
}
