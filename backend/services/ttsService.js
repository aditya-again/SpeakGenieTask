// ttsService.js (Google Translate TTS via google-tts-api)
// No API key required. Returns MP3 audio.

import fetch from 'node-fetch'
import googleTTS from 'google-tts-api'

/**
 * Synthesize text to audio using Google Translate TTS (unofficial).
 * @param {{text: string, voice?: string, language?: string}} params
 * @returns {Promise<{audioBuffer: Buffer, contentType: string}>}
 */
export async function synthesizeSpeech({ text, voice, language = 'en' }) {
  try {
    const url = googleTTS.getAudioUrl(text, {
      lang: language,
      slow: false,
      host: 'https://translate.google.com',
    })
    const res = await fetch(url)
    if (!res.ok) {
      const t = await res.text().catch(() => '')
      throw new Error(`gTTS fetch failed: ${res.status} ${t}`)
    }
    const arrayBuf = await res.arrayBuffer()
    return { audioBuffer: Buffer.from(arrayBuf), contentType: 'audio/mpeg' }
  } catch (err) {
    console.error('synthesizeSpeech failed', err)
    throw err
  }
}
