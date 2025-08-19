import './App.scss'
import React, { useState } from 'react'
import ChatbotScreen from './pages/ChatbotScreen.jsx'
import RoleplayScreen from './pages/RoleplayScreen.jsx'

function App() {
  const [mode, setMode] = useState('chat') // 'chat' | 'roleplay'
  const [chatMessages, setChatMessages] = useState([])
  const [roleMessages, setRoleMessages] = useState([])
  const [roleplayContext, setRoleplayContext] = useState('')
  return (
    <>
      <div>
        <div className='container'>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
          <div className="random-position"></div>
        </div>
        <div className='display'>
          <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: 8 }}>
            <button
              onClick={() => setMode('chat')}
              className={`btn ${mode === 'chat' ? 'btn-primary' : ''}`}
              aria-pressed={mode === 'chat'}
            >
              Chatbot
            </button>
            <button
              onClick={() => setMode('roleplay')}
              className={`btn ${mode === 'roleplay' ? 'btn-primary' : ''}`}
              aria-pressed={mode === 'roleplay'}
            >
              Roleplay
            </button>
          </div>
          {mode === 'chat' ? (
            <ChatbotScreen mode={mode} messages={chatMessages} setMessages={setChatMessages} />
          ) : (
            <RoleplayScreen
              mode={mode}
              messages={roleMessages}
              setMessages={setRoleMessages}
              roleplayContext={roleplayContext}
              setRoleplayContext={setRoleplayContext}
            />
          )}
        </div>
      </div>
    </>
  )
}

export default App
