// useSpeechRecognition.js - Web Speech API (SpeechRecognition) single-utterance helper
import { useCallback, useMemo, useRef, useState } from 'react'

export default function useSpeechRecognition(opts = {}) {
  const { lang = 'en-US', interimResults = false, continuous = false } = opts
  const SpeechRecognition = useMemo(() => {
    if (typeof window === 'undefined') return undefined
    return window.SpeechRecognition || window.webkitSpeechRecognition
  }, [])

  const supported = !!SpeechRecognition
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef(null)

  const transcribeOnce = useCallback(() => {
    if (!supported) return Promise.reject(new Error('SpeechRecognition not supported'))
    if (isListening) return Promise.reject(new Error('Already listening'))
    return new Promise((resolve, reject) => {
      try {
        const rec = new SpeechRecognition()
        recognitionRef.current = rec
        rec.lang = lang
        rec.interimResults = interimResults
        rec.maxAlternatives = 1
        rec.continuous = continuous // typically false for single utterance

        let finalText = ''
        setIsListening(true)

        rec.onresult = (event) => {
          const res = event.results[event.resultIndex]
          if (res && res[0]) {
            finalText = String(res[0].transcript || '').trim()
          }
        }
        rec.onerror = (e) => {
          setIsListening(false)
          reject(e.error ? new Error(e.error) : e)
        }
        rec.onend = () => {
          setIsListening(false)
          recognitionRef.current = null
          if (finalText) resolve(finalText)
          else reject(new Error('No speech detected'))
        }

        rec.start()
      } catch (e) {
        setIsListening(false)
        reject(e)
      }
    })
  }, [SpeechRecognition, supported, isListening, lang, interimResults, continuous])

  const abort = useCallback(() => {
    const rec = recognitionRef.current
    if (rec) try { rec.abort() } catch {}
    recognitionRef.current = null
    setIsListening(false)
  }, [])

  return { supported, isListening, transcribeOnce, abort }
}
