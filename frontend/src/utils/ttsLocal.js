// ttsLocal.js - simple browser SpeechSynthesis fallback

/**
 * Speak text using the browser's SpeechSynthesis API.
 * Returns a Promise that resolves when speaking ends or rejects on error.
 */
export function speakLocal(text, { lang = 'en-US', rate = 1, pitch = 1, volume = 1 } = {}) {
  return new Promise((resolve, reject) => {
    try {
      if (!('speechSynthesis' in window)) {
        return reject(new Error('SpeechSynthesis not supported'))
      }
      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = lang
      utter.rate = rate
      utter.pitch = pitch
      utter.volume = volume
      utter.onend = () => resolve()
      utter.onerror = (e) => reject(e?.error || new Error('SpeechSynthesis error'))
      window.speechSynthesis.speak(utter)
    } catch (e) {
      reject(e)
    }
  })
}
