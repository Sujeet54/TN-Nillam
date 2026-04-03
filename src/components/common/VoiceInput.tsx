import { useCallback } from 'react'
import { Mic, MicOff } from 'lucide-react'
import { useVoiceTranscription } from '../../hooks/useVoiceTranscription'

interface VoiceInputProps {
  value: string
  onChange: (value: string) => void
  language?: 'en-IN' | 'ta-IN'
  placeholder?: string
  multiline?: boolean
  rows?: number
  className?: string
  id?: string
}

export default function VoiceInput({
  value,
  onChange,
  language = 'en-IN',
  placeholder,
  multiline = false,
  rows = 3,
  className = '',
  id,
}: VoiceInputProps) {
  const { isListening, isSupported, transcript, startListening, stopListening, resetTranscript } = useVoiceTranscription()

  const handleStart = useCallback(() => {
    resetTranscript()
    startListening(language)
  }, [language, resetTranscript, startListening])

  const handleStop = useCallback(() => {
    stopListening()
    if (transcript) {
      onChange(value ? `${value} ${transcript}` : transcript)
      resetTranscript()
    }
  }, [stopListening, transcript, value, onChange, resetTranscript])

  const toggleListening = useCallback(() => {
    if (isListening) {
      handleStop()
    } else {
      handleStart()
    }
  }, [isListening, handleStart, handleStop])

  if (!isSupported) return null

  const inputClass = `w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-colors pr-12 ${className}`

  return (
    <div className="relative">
      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className={inputClass}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
      )}
      <button
        type="button"
        onClick={toggleListening}
        className={`absolute right-3 top-3 p-1.5 rounded-full transition-colors ${
          isListening
            ? 'bg-error text-white animate-pulse'
            : 'bg-surface text-text-muted hover:text-primary hover:bg-primary/10'
        }`}
        title={isListening ? 'Stop recording' : 'Start voice input'}
      >
        {isListening ? <MicOff size={18} /> : <Mic size={18} />}
      </button>
      {isListening && (
        <div className="absolute right-12 top-3 flex items-center gap-1">
          <span className="text-xs text-error font-medium">Recording...</span>
        </div>
      )}
    </div>
  )
}
