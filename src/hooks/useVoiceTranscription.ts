import { useState, useCallback, useRef, useEffect } from 'react'

interface UseVoiceTranscriptionReturn {
  isListening: boolean
  isSupported: boolean
  transcript: string
  interimTranscript: string
  error: string | null
  startListening: (lang?: string) => void
  stopListening: () => void
  resetTranscript: () => void
}

export function useVoiceTranscription(): UseVoiceTranscriptionReturn {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)
  const isSupportedRef = useRef(false)

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    isSupportedRef.current = !!SpeechRecognition
  }, [])

  const startListening = useCallback((lang = 'en-IN') => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError('Voice input is not supported in this browser. Try Chrome or Edge.')
      return
    }

    setError(null)

    if (recognitionRef.current) {
      try { recognitionRef.current.abort() } catch {}
      recognitionRef.current = null
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang
    recognition.maxAlternatives = 1

    recognition.onresult = (event: any) => {
      let interim = ''
      let final = ''
      for (let i = 0; i < event.results.length; i++) {
        const t = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          final += t
        } else {
          interim += t
        }
      }
      if (final) {
        setTranscript(prev => prev + (prev && final ? ' ' : '') + final.trim())
      }
      setInterimTranscript(interim.trim())
    }

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error)
      if (event.error === 'not-allowed') {
        setError('Microphone blocked. Click the 🔒 icon in your address bar → allow microphone → try again.')
      } else if (event.error === 'no-speech') {
        // Don't show error for no-speech, just stop listening
      } else if (event.error === 'aborted') {
        // User stopped manually, no error
      } else {
        setError(`Voice error: ${event.error}. Try using Chrome browser.`)
      }
      setIsListening(false)
      setInterimTranscript('')
    }

    recognition.onend = () => {
      setIsListening(false)
      setInterimTranscript('')
    }

    recognitionRef.current = recognition

    try {
      recognition.start()
      setIsListening(true)
    } catch (err: any) {
      console.error('Failed to start recognition:', err)
      setIsListening(false)
      if (err.message?.includes('NotAllowedError')) {
        setError('Microphone permission denied. Please allow access and try again.')
      } else {
        setError('Failed to start voice recognition')
      }
    }
  }, [])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop() } catch {}
      recognitionRef.current = null
    }
    setIsListening(false)
    setInterimTranscript('')
  }, [])

  const resetTranscript = useCallback(() => {
    setTranscript('')
    setInterimTranscript('')
    setError(null)
  }, [])

  return {
    isListening,
    isSupported: isSupportedRef.current,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  }
}
