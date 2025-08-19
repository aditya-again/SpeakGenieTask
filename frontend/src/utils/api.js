// api.js - Frontend API client for backend routes
const BASE_URL = import.meta.env.VITE_API_BASE || 'http://localhost:5000'

// POST /stt with FormData audio file
export async function sttRequest(audioBlob) {
  const fd = new FormData()
  const file = new File([audioBlob], 'speech.webm', { type: audioBlob.type || 'audio/webm' })
  fd.append('audio', file)

  const res = await fetch(`${BASE_URL}/stt`, { method: 'POST', body: fd })
  if (!res.ok) throw new Error('STT request failed')
  return res.json()
}

// POST /chat with {message, mode, roleplayContext}
export async function chatRequest({ message, mode, roleplayContext }) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message, mode, roleplayContext })
  })
  if (!res.ok) throw new Error('Chat request failed')
  return res.json()
}

// POST /tts with {text}
export async function ttsRequest({ text, voice, language }) {
  const res = await fetch(`${BASE_URL}/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice, language })
  })
  if (!res.ok) throw new Error('TTS request failed')
  const blob = await res.blob()
  return { audioBlob: blob }
}
