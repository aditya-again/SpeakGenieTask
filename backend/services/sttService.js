// sttService.js - Stubbed as we now rely on the browser's Web Speech API for STT.
// Keeping the API shape so the backend route remains valid if called.

export async function transcribeAudio(_audioBuffer, _mimeType) {
  // Informative, but do not throw: return a friendly message.
  return '(speech handled in browser)'
}
