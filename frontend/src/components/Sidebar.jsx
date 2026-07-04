import { useEffect, useState } from 'react'
import { PlusCircle, MessageSquare, Trash2, Bot, LogOut } from 'lucide-react'
import { getSessions, deleteSession } from '../api/axiosClient'

export default function Sidebar({ activeSessionId, onSelectSession, onNewChat, onLogout }) {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading]   = useState(true)

  // Load sessions on mount and when active session changes
  useEffect(() => {
    fetchSessions()
  }, [activeSessionId])

  const fetchSessions = async () => {
    try {
      const res = await getSessions()
      setSessions(res.data)
    } catch {
      // Silently fail — user stays on current view
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (e, sessionId) => {
    e.stopPropagation()  // Don't trigger session select
    try {
      await deleteSession(sessionId)
      setSessions(prev => prev.filter(s => s.id !== sessionId))
      if (activeSessionId === sessionId) onNewChat()
    } catch {
      alert('Failed to delete chat.')
    }
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  return (
    <aside className="flex flex-col h-full w-64 flex-shrink-0"
           style={{ background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)' }}>

      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5"
           style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
             style={{ background: 'var(--accent)' }}>
          <Bot size={18} color="#fff" />
        </div>
        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          AI Chatbot
        </span>
      </div>

      {/* New Chat Button */}
      <div className="px-3 py-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
          style={{ background: 'var(--accent)', color: '#fff' }}
        >
          <PlusCircle size={16} />
          New Chat
        </button>
      </div>

      {/* Session List */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {loading ? (
          <p className="text-xs px-2 py-4 text-center" style={{ color: 'var(--text-muted)' }}>
            Loading chats...
          </p>
        ) : sessions.length === 0 ? (
          <p className="text-xs px-2 py-4 text-center" style={{ color: 'var(--text-muted)' }}>
            No chats yet. Start one!
          </p>
        ) : (
          sessions.map(session => (
            <div
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className="group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer mb-1 transition-all"
              style={{
                background: activeSessionId === session.id ? 'var(--bg-card)' : 'transparent',
                border: activeSessionId === session.id ? '1px solid var(--border)' : '1px solid transparent',
              }}
            >
              <MessageSquare size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <span className="flex-1 text-xs truncate" style={{ color: 'var(--text-primary)' }}>
                {session.title}
              </span>
              <button
                onClick={(e) => handleDelete(e, session.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                title="Delete chat"
              >
                <Trash2 size={13} style={{ color: 'var(--error)' }} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* User + Logout */}
      <div className="px-3 py-3" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 px-2 py-2 rounded-xl"
             style={{ background: 'var(--bg-card)' }}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
               style={{ background: 'var(--accent)', color: '#fff' }}>
            {user.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <span className="flex-1 text-xs truncate" style={{ color: 'var(--text-primary)' }}>
            {user.username || 'User'}
          </span>
          <button onClick={onLogout} title="Logout">
            <LogOut size={15} style={{ color: 'var(--text-muted)' }} />
          </button>
        </div>
      </div>
    </aside>
  )
}
