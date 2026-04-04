import { useCallback, useState } from 'react'
import { Mic, MicOff, AlertCircle } from 'lucide-react'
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
  const { isListening, isSupported, transcript, interimTranscript, error, startListening, stopListening, resetTranscript } = useVoiceTranscription()
  const [showVoiceHint, setShowVoiceHint] = useState(false)

  const handleStart = useCallback(() => {
    resetTranscript()
    startListening(language)
  }, [language, resetTranscript, startListening])

  const handleStop = useCallback(() => {
    stopListening()
  }, [stopListening])

  const appendTranscript = useCallback(() => {
    if (transcript) {
      const newValue = value ? `${value} ${transcript}` : transcript
      onChange(newValue)
      resetTranscript()
    }
  }, [transcript, value, onChange, resetTranscript])

  const toggleListening = useCallback(() => {
    if (isListening) {
      handleStop()
      setTimeout(() => appendTranscript(), 150)
    } else {
      handleStart()
    }
  }, [isListening, handleStart, handleStop, appendTranscript])

  const inputClass = `w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-colors ${isSupported ? 'pr-12' : ''} ${className}`

  const displayPlaceholder = isListening && interimTranscript
    ? `${placeholder || ''} (${interimTranscript})`
    : placeholder

  return (
    <div className="relative">
      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={displayPlaceholder}
          rows={rows}
          className={`${inputClass} ${isListening ? 'border-primary/50 bg-primary/5' : ''}`}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={displayPlaceholder}
          className={`${inputClass} ${isListening ? 'border-primary/50 bg-primary/5' : ''}`}
        />
      )}

      {isSupported && (
        <>
          <button
            type="button"
            onClick={toggleListening}
            className={`absolute right-3 top-3 p-1.5 rounded-full transition-colors ${
              isListening
                ? 'bg-error text-white animate-pulse'
                : error
                ? 'bg-error/10 text-error hover:text-primary hover:bg-primary/10'
                : 'bg-surface text-text-muted hover:text-primary hover:bg-primary/10'
            }`}
            title={isListening ? 'Stop recording' : error ? 'Voice error — click to retry' : 'Start voice input'}
            onMouseEnter={() => setShowVoiceHint(true)}
            onMouseLeave={() => setShowVoiceHint(false)}
          >
            {error ? <AlertCircle size={18} /> : isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          {showVoiceHint && !isListening && !error && (
            <div className="absolute right-12 top-3 bg-secondary text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
              {language === 'ta-IN' ? 'தமிழில் பேசுங்கள்' : 'Speak in English'}
            </div>
          )}
        </>
      )}

      {error && (
        <p className="text-xs text-error mt-1">{error}</p>
      )}

      {!isSupported && (
        <p className="text-xs text-text-muted mt-1">
          Voice input requires Chrome or Edge. You can type manually instead.
        </p>
      )}
    </div>
  )
}
