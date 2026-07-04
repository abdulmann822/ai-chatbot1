import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import ChatBubble, { TypingIndicator } from '../components/ChatBubble'
import ChatInput from '../components/ChatInput'
import { sendMessage, getSession } from '../api/axiosClient'

const STARTER_PROMPTS = [
  'Explain how machine learning works',
  'Write a Python function to sort a list',
  'What are the best practices in REST API design?',
  'Help me write a professional email',
]

export default function ChatPage() {
  const navigate = useNavigate()
  const bottomRef = useRef(null)

  const [messages,        setMessages]        = useState([])
  const [activeSessionId, setActiveSessionId] = useState(null)
  const [isTyping,        setIsTyping]        = useState(false)
  const [error,           setError]           = useState('')

  // Scroll to bottom whenever messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  // Load a previous session when selected from sidebar
  const handleSelectSession = async (sessionId) => {
    try {
      const res = await getSession(sessionId)
      setActiveSessionId(sessionId)
      setMessages(res.data.messages)
      setError('')
    } catch {
      setError('Failed to load chat. Please try again.')
    }
  }

  // Start a fresh chat
  const handleNewChat = () => {
    setActiveSessionId(null)
    setMessages([])
    setError('')
  }

  // Send a message
  const handleSend = async (text) => {
    setError('')

    // Optimistically show the user's message
    const tempUserMsg = { id: Date.now(), role: 'user', content: text, created_at: new Date().toISOString() }
    setMessages(prev => [...prev, tempUserMsg])
    setIsTyping(true)

    try {
      const res = await sendMessage({
        session_id: activeSessionId,
        message: text
      })

      const { session_id, user_message, assistant_message } = res.data

      // Replace temp message with real one + add AI reply
      setMessages(prev => [
        ...prev.filter(m => m.id !== tempUserMsg.id),
        user_message,
        assistant_message
      ])
      setActiveSessionId(session_id)

    } catch (err) {
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id))
      setError(err.response?.data?.detail || 'Failed to send message. Is the backend running?')
    } finally {
      setIsTyping(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="flex h-screen" style={{ background: 'var(--bg-primary)' }}>

      <Sidebar
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onLogout={handleLogout}
      />

      {/* Main chat area */}
      <main className="flex flex-col flex-1 min-w-0">

        {/* Header */}
        <div className="flex items-center px-6 py-4"
             style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            {activeSessionId ? 'Chat' : 'New Chat'}
          </h2>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4">

          {/* Empty state */}
          {messages.length === 0 && !isTyping && (
            <div className="flex flex-col items-center justify-center flex-1 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                     style={{ background: 'var(--accent-glow)', border: '1px solid var(--accent)' }}>
                  <Sparkles size={28} style={{ color: 'var(--accent)' }} />
                </div>
                <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  How can I help you?
                </h3>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Ask me anything — code, writing, analysis, or just a chat.
                </p>
              </div>

              {/* Starter prompt buttons */}
              <div className="grid grid-cols-2 gap-2 w-full max-w-lg">
                {STARTER_PROMPTS.map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="text-left px-3 py-3 rounded-xl text-xs transition-all"
                    style={{
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message list */}
          {messages.map(msg => (
            <ChatBubble key={msg.id} role={msg.role} content={msg.content} createdAt={msg.created_at} />
          ))}

          {isTyping && <TypingIndicator />}

          {error && (
            <p className="text-xs text-center px-4 py-2 rounded-lg mx-auto"
               style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--error)', border: '1px solid rgba(248,113,113,0.2)' }}>
              {error}
            </p>
          )}

          <div ref={bottomRef} />
        </div>

        <ChatInput onSend={handleSend} disabled={isTyping} />
      </main>
    </div>
  )
}
