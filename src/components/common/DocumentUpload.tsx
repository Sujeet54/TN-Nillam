import { useState, useCallback } from 'react'
import { X, Plus, FileText } from 'lucide-react'
import { DOCUMENT_TYPES } from '../../lib/constants'

interface DocumentUploadProps {
  documents: { file: File; type: string }[]
  onChange: (documents: { file: File; type: string }[]) => void
  maxDocuments?: number
}

export default function DocumentUpload({ documents, onChange, maxDocuments = 5 }: DocumentUploadProps) {
  const [previews, setPreviews] = useState<{ name: string; type: string }[]>([])

  const handleFiles = useCallback((files: FileList | null, docType: string) => {
    if (!files) return
    const remaining = maxDocuments - documents.length
    const newFiles = Array.from(files).slice(0, remaining)
    const newDocs = newFiles.map((file) => ({ file, type: docType }))
    onChange([...documents, ...newDocs])
    setPreviews((prev) => [...prev, ...newFiles.map((f) => ({ name: f.name, type: docType }))])
  }, [documents, onChange, maxDocuments])

  const removeDocument = useCallback((index: number) => {
    const newDocs = documents.filter((_, i) => i !== index)
    onChange(newDocs)
    setPreviews((prev) => prev.filter((_, i) => i !== index))
  }, [documents, onChange])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-text-primary">
          Upload Documents ({documents.length}/{maxDocuments})
        </p>
      </div>

      <div className="space-y-3">
        {previews.map((doc, index) => (
          <div key={index} className="flex items-center gap-3 p-3 bg-surface rounded-lg">
            <FileText size={20} className="text-text-muted flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text-primary truncate">{doc.name}</p>
              <p className="text-xs text-text-muted capitalize">{doc.type.replace('_', ' ')}</p>
            </div>
            <button
              type="button"
              onClick={() => removeDocument(index)}
              className="p-1 text-text-muted hover:text-error transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        ))}

        {documents.length < maxDocuments && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <select
                id={`doc-type-${documents.length}`}
                className="flex-1 px-3 py-2 border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
              >
                <option value="">Select document type</option>
                {DOCUMENT_TYPES.map((dt) => (
                  <option key={dt.value} value={dt.value}>{dt.label}</option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg cursor-pointer hover:bg-primary/20 transition-colors text-sm font-medium">
                <Plus size={16} />
                Upload
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const select = document.getElementById(`doc-type-${documents.length}`) as HTMLSelectElement
                    const type = select?.value || ''
                    if (!type) return
                    handleFiles(e.target.files, type)
                    if (select) select.value = ''
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {documents.length === 0 && (
        <p className="text-sm text-text-muted text-center py-4">
          Upload property documents like Patta, Chitta, Adangal, FMB Sketch, etc. (max {maxDocuments})
        </p>
      )}
    </div>
  )
}
