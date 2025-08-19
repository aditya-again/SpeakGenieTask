// ChatbotScreen.jsx
// Chat UI with mic button (STT), messages, and speaker (TTS)
import React, { useState, useRef } from 'react'
import { chatRequest, ttsRequest } from '../utils/api'
import { speakLocal } from '../utils/ttsLocal'
import useSpeechRecognition from '../utils/useSpeechRecognition'

export default function ChatbotScreen({ mode = 'chat', messages, setMessages }) {
  const [loading, setLoading] = useState(false)
  const audioRef = useRef(null)
  const { supported, isListening, transcribeOnce, abort } = useSpeechRecognition({ lang: 'en-US' })

  async function handleMicClick() {
  if (!supported) {
      alert('SpeechRecognition is not supported in this browser. Try Chrome or Edge on desktop.')
      return
    }
    try {
      if (!isListening) {
        setLoading(true)
        const text = await transcribeOnce()
        if (text) {
          const userMsg = { role: 'user', text }
          setMessages(prev => [...prev, userMsg])
        const chat = await chatRequest({ message: text, mode })
        const raw = chat?.reply
        const aiText = raw === 'GGHASGENSKSDNDEJSAJJJJJJ' ? 'Hmm, I can’t answer that one. Let’s talk about English or practice a new word together!' : (raw || 'Sorry, I did not understand.')
        const aiMsg = { role: 'assistant', text: aiText, feedbackEmoji: chat?.feedbackEmoji }
          setMessages(prev => [...prev, aiMsg])
        }
      } else {
        abort()
      }
    } catch (e) {
      console.error(e)
      const msg = e?.name === 'NotAllowedError' || String(e?.message || '').toLowerCase().includes('permission')
        ? 'Microphone permission not granted.'
        : (e?.message || 'Speech recognition failed')
      alert(msg)
    } finally {
      setLoading(false)
    }
  }

  async function handleSpeak(text) {
    try {
      const { audioBlob } = await ttsRequest({ text })
      // If backend returns an almost-empty/silent blob, use local TTS
      if (!audioBlob || audioBlob.size < 60) {
        await speakLocal(text)
        return
      }
      const url = URL.createObjectURL(audioBlob)
      if (audioRef.current) {
        audioRef.current.src = url
        await audioRef.current.play()
      }
    } catch (e) {
      console.error(e)
      // Fallback to browser speech
      try {
        await speakLocal(text)
      } catch (err) {
        console.error(err)
        alert('TTS failed')
      }
    }
  }

  return (
    <div style={{ color: '#fff', width: '100%', height: '100%', padding: 16, display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ marginTop: 8, marginBottom: 12 }}>AI Chatbot</h2>
      <div style={{ background: '#1e1e1e', borderRadius: 12, padding: 12, flex: 1, overflowY: 'auto', marginBottom: 12 }}>
        {messages.length === 0 && (
          <p style={{ opacity: 0.7 }}>Tap the mic and ask a question. Example: "Hi Genie, what is a noun?"</p>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ margin: '8px 0', display: 'flex', gap: 8, alignItems: 'center' }}>
            <strong style={{ color: m.role === 'user' ? '#4FC3F7' : '#81C784' }}>{m.role === 'user' ? 'You' : 'Genie'}:</strong>
            <span>{m.text}</span>
            {m.role === 'assistant' && (
              <>
                {m.feedbackEmoji && (
                  <span style={{ opacity: 0.85, marginLeft: 8, fontSize: 18 }}>{m.feedbackEmoji}</span>
                )}
                <button onClick={() => handleSpeak(m.text)} className="btn btn-ghost" style={{ marginLeft: 'auto' }}>🔊</button>
              </>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={handleMicClick} disabled={loading} className="btn btn-primary">
          {isListening ? 'Stop ⏺️' : 'Mic 🎤'}
        </button>
        {loading && <span>Processing…</span>}
      </div>

      <audio ref={audioRef} hidden />
    </div>
  )
}
