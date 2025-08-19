// Express server for AI Tutor backend
// Provides routes for STT (/stt), chat (/chat), and TTS (/tts)

import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import multer from 'multer'

import { transcribeAudio } from './services/sttService.js'
import { getChatResponse } from './services/chatService.js'
import { synthesizeSpeech } from './services/ttsService.js'

dotenv.config()

const app = express()
const port = process.env.PORT || 5000

// Middlewares
app.use(cors({ origin: process.env.CORS_ORIGIN || '*'}))
app.use(express.json({ limit: '10mb' }))

// Multer for audio uploads
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } })

// Health check
app.get('/health', (_req, res) => {
  res.json({ ok: true })
})

// POST /stt -> converts speech (audio) to text
app.post('/stt', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No audio file uploaded (field name: audio)' })
    const { buffer, mimetype } = req.file
    const text = await transcribeAudio(buffer, mimetype)
    res.json({ text })
  } catch (err) {
    console.error('STT error', err)
    res.status(500).json({ error: 'Failed to transcribe audio' })
  }
})

// POST /chat -> takes text + mode + roleplayContext and returns GPT reply
app.post('/chat', async (req, res) => {
  try {
    const { message, mode, roleplayContext } = req.body || {}
    if (!message) return res.status(400).json({ error: 'message is required' })
    const { reply, feedbackEmoji } = await getChatResponse({ message, mode, roleplayContext })
    res.json({ reply, feedbackEmoji })
  } catch (err) {
    console.error('Chat error', err)
    res.status(500).json({ error: 'Failed to get chat response' })
  }
})

// POST /tts -> converts text to audio
app.post('/tts', async (req, res) => {
  try {
    const { text, voice, language } = req.body || {}
    if (!text) return res.status(400).json({ error: 'text is required' })

    const { audioBuffer, contentType } = await synthesizeSpeech({ text, voice, language })

    res.setHeader('Content-Type', contentType)
    res.setHeader('Content-Length', audioBuffer.length)
    res.send(audioBuffer)
  } catch (err) {
    console.error('TTS error', err)
    res.status(500).json({ error: 'Failed to synthesize speech' })
  }
})

app.listen(port, () => {
  console.log(`AI Tutor backend listening on port ${port}`)
})
