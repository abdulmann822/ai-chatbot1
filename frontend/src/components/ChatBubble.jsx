import ReactMarkdown from 'react-markdown'
import { Bot, User } from 'lucide-react'

// Typing animation shown while AI is thinking
export function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 message-enter">
      <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
           style={{ background: 'var(--accent-glow)', border: '1px solid var(--accent)' }}>
        <Bot size={16} style={{ color: 'var(--accent)' }} />
      </div>
      <div className="px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2"
           style={{ background: 'var(--ai-bubble)', border: '1px solid var(--border)' }}>
        <div className="typing-dot" />
        <div className="typing-dot" />
        <div className="typing-dot" />
      </div>
    </div>
  )
}

// Single message bubble — handles both user and assistant roles
export default function ChatBubble({ role, content, createdAt }) {
  const isUser = role === 'user'

  const time = createdAt
    ? new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : ''

  if (isUser) {
    return (
      <div className="flex items-start gap-3 justify-end message-enter">
        <div className="max-w-[75%]">
          <div className="px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed"
               style={{ background: 'var(--user-bubble)', color: '#fff' }}>
            {content}
          </div>
          {time && (
            <p className="text-xs mt-1 text-right" style={{ color: 'var(--text-muted)' }}>{time}</p>
          )}
        </div>
        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
             style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <User size={16} style={{ color: 'var(--text-muted)' }} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3 message-enter">
      <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
           style={{ background: 'var(--accent-glow)', border: '1px solid var(--accent)' }}>
        <Bot size={16} style={{ color: 'var(--accent)' }} />
      </div>
      <div className="max-w-[75%]">
        <div className="px-4 py-3 rounded-2xl rounded-tl-sm text-sm prose-chat"
             style={{ background: 'var(--ai-bubble)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
        {time && (
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{time}</p>
        )}
      </div>
    </div>
  )
}
