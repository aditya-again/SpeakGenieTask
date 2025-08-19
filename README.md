# AI Tutor

Real-time, voice-enabled English tutor with two modes: general Chatbot and Roleplay. Frontend is React (Vite). Backend is Node.js/Express.

## How it works
- Input (speech): The browser’s Web Speech API captures a single utterance and converts it to text on-device.
- Chat response: The frontend sends the text to the backend `/chat`. The backend maintains separate in-memory contexts for Chatbot and Roleplay, builds a strict plain‑text system prompt, and calls OpenAI Chat Completions (when an API key is provided). If no key is set, a demo echo is returned.
- Feedback metadata: The backend derives a small encouragement indicator from the reply text and returns it as metadata alongside the plain reply.
- Output (audio): The frontend can request `/tts` to synthesize the assistant reply via an unofficial Google Translate TTS endpoint (MP3). If that fails or returns very small audio, the frontend falls back to the browser’s SpeechSynthesis.

## Data flow
1) User taps mic → browser SpeechRecognition (single utterance) → text.
2) Frontend POST `/chat` with { message, mode, roleplayContext? }.
3) Backend builds or resets the correct system prompt, calls OpenAI (if available), computes feedback metadata, returns reply.
4) Frontend optionally POST `/tts` with { text } and plays the MP3 response; otherwise uses SpeechSynthesis as fallback.

## Design decisions
- Plain text only: The system prompt enforces plain text responses to keep output consistent for young learners.
- Roleplay context: Roleplay mode resets its system prompt when the user changes the scenario, keeping conversations on-topic.
- Native-first speech: Browser SpeechRecognition and SpeechSynthesis reduce setup friction; backend TTS provides consistent audio when available.
- Simple state: Per-mode conversations are kept in-memory on the server; no persistence or per-user sessions are implemented.
- Minimal dependencies: TTS uses an unofficial endpoint to avoid API keys; OpenAI is optional for demo mode.

## API surface (summary)
- `GET /health` → `{ ok: true }`.
- `POST /stt` (FormData field `audio`) → returns a stub string; current app uses browser STT instead of this endpoint.
- `POST /chat` with `{ message: string, mode: 'chat'|'roleplay', roleplayContext?: string }` → returns the assistant reply (and backend derives feedback metadata from the reply).
- `POST /tts` with `{ text: string, voice?: string, language?: string }` → returns MP3 audio.

## Setup
Prerequisites: Node.js 18+.

1) Backend
- Copy `backend/.env.example` to `backend/.env` and set values as needed (e.g., `OPENAI_API_KEY` to enable real model replies).
- Install and run:

```pwsh
cd backend
npm install
npm run dev
```

2) Frontend
- (Optional) Create `frontend/.env` if your backend URL is not the default:

```
VITE_API_BASE=http://localhost:5000
```

- Install and run:

```pwsh
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Repository layout
- `frontend/` React + Vite app (UI, speech helpers, API client)
- `backend/` Express API (`/chat`, `/tts`, `/stt`, `/health`)

## Deliverables completed

Core deliverables
- AI Chatbot screen: voice input (browser SpeechRecognition), GPT-generated child‑friendly plain‑text replies, and voice output (backend TTS with SpeechSynthesis fallback).
- Roleplay mode: contextual conversations driven by a user‑provided scenario (e.g., School, Store, Home); the roleplay system prompt is reset whenever the context changes.
- Codebase hygiene: concise, documented structure with this README and clear separation of backend services and frontend pages.

Bonus deliverables
- Native language playback: backend `/tts` supports the `language` parameter (for example, `hi` for Hindi) so replies can be synthesized in other languages when requested.
- Emoji feedback: backend derives a lightweight encouragement indicator from the reply text and returns it as metadata alongside the plain reply.
- Safe, child‑friendly AI personality: enforced via a strict system prompt with constraints and a fixed string on unsafe attempts.
- Smart speaking tips: the system prompt directs the tutor to simplify explanations, encourage, and offer gentle advice when the student seems confused.