import { useState } from 'react'
import { Send } from 'lucide-react'

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState('')

  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setText('')
  }

  // Send on Enter, new line on Shift+Enter
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="p-4" style={{ borderTop: '1px solid var(--border)' }}>
      <div className="flex items-end gap-3 rounded-2xl px-4 py-3"
           style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>

        <textarea
          rows={1}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            // Auto-grow textarea up to 5 lines
            e.target.style.height = 'auto'
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
          }}
          onKeyDown={handleKeyDown}
          placeholder="Message AI..."
          disabled={disabled}
          style={{
            background: 'transparent',
            border: 'none',
            outline: 'none',
            resize: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.9rem',
            lineHeight: '1.5',
            width: '100%',
            minHeight: '24px',
            maxHeight: '120px',
            overflow: 'hidden',
          }}
        />

        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150"
          style={{
            background: (disabled || !text.trim()) ? 'var(--border)' : 'var(--accent)',
            cursor: (disabled || !text.trim()) ? 'not-allowed' : 'pointer',
          }}
        >
          <Send size={16} color="#fff" />
        </button>
      </div>

      <p className="text-center text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
        Enter to send · Shift+Enter for new line
      </p>
    </div>
  )
}
