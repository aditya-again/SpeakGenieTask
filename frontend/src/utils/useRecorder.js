// useRecorder.js - Simple mic recording hook using MediaRecorder
import { useRef, useState } from 'react'

export default function useRecorder() {
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const streamRef = useRef(null)
  const [isRecording, setIsRecording] = useState(false)

  async function startRecording() {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      throw new Error('Recording not supported in this environment')
    }
    if (!('mediaDevices' in navigator) || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Microphone not supported')
    }
    if (typeof window.MediaRecorder === 'undefined') {
      throw new Error('MediaRecorder is not supported in this browser')
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    streamRef.current = stream
    // Pick a supported mimeType for better browser compatibility
    let mimeType
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      ''
    ]
    for (const c of candidates) {
      if (!c || (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c))) {
        mimeType = c
        break
      }
    }
    const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    chunksRef.current = []
    mr.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
    }
    const stopped = new Promise(resolve => {
      mr.onstop = () => resolve()
    })
    mediaRecorderRef.current = mr
    mr.start()
    setIsRecording(true)
    await Promise.resolve()
    return stopped
  }

  async function stopRecording() {
    const mr = mediaRecorderRef.current
    if (!mr) return null
    return new Promise(resolve => {
      mr.onstop = () => {
        // Prefer the recorder's type if available; fallback to webm
        const type = mr.mimeType || 'audio/webm'
        const blob = new Blob(chunksRef.current, { type })
        setIsRecording(false)
        // Stop input tracks to release mic
        const s = streamRef.current
        if (s) {
          s.getTracks().forEach(t => t.stop())
          streamRef.current = null
        }
        resolve(blob)
      }
      mr.stop()
    })
  }

  return { isRecording, startRecording, stopRecording }
}
