import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Eye, EyeOff } from 'lucide-react'
import { loginUser, registerUser } from '../api/axiosClient'

export default function LoginPage() {
  const navigate  = useNavigate()
  const [mode, setMode]       = useState('login')   // 'login' | 'register'
  const [showPw, setShowPw]   = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [form, setForm]       = useState({ username: '', email: '', password: '' })

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async () => {
    setError('')
    if (!form.email || !form.password) {
      setError('Email and password are required.')
      return
    }
    if (mode === 'register' && !form.username) {
      setError('Username is required.')
      return
    }

    setLoading(true)
    try {
      if (mode === 'login') {
        const res = await loginUser({ email: form.email, password: form.password })
        localStorage.setItem('token', res.data.access_token)
        localStorage.setItem('user', JSON.stringify(res.data.user))
        navigate('/chat')
      } else {
        await registerUser({ username: form.username, email: form.email, password: form.password })
        // Auto-login after register
        const res = await loginUser({ email: form.email, password: form.password })
        localStorage.setItem('token', res.data.access_token)
        localStorage.setItem('user', JSON.stringify(res.data.user))
        navigate('/chat')
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => { if (e.key === 'Enter') handleSubmit() }

  const inputStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    color: 'var(--text-primary)',
    padding: '0.65rem 0.9rem',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
  }

  return (
    <div className="flex items-center justify-center h-screen"
         style={{ background: 'var(--bg-primary)' }}>

      <div className="w-full max-w-sm px-4">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
               style={{ background: 'var(--accent)' }}>
            <Bot size={28} color="#fff" />
          </div>
          <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            AI Chatbot
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-6"
             style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>

          {/* Tab Toggle */}
          <div className="flex rounded-xl p-1 mb-5"
               style={{ background: 'var(--bg-card)' }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => { setMode(m); setError('') }}
                      className="flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize"
                      style={{
                        background: mode === m ? 'var(--accent)' : 'transparent',
                        color: mode === m ? '#fff' : 'var(--text-muted)',
                      }}>
                {m}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {mode === 'register' && (
              <input
                style={inputStyle}
                placeholder="Username"
                value={form.username}
                onChange={update('username')}
                onKeyDown={handleKey}
              />
            )}
            <input
              style={inputStyle}
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={update('email')}
              onKeyDown={handleKey}
            />
            <div className="relative">
              <input
                style={inputStyle}
                type={showPw ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={update('password')}
                onKeyDown={handleKey}
              />
              <button
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPw
                  ? <EyeOff size={16} style={{ color: 'var(--text-muted)' }} />
                  : <Eye    size={16} style={{ color: 'var(--text-muted)' }} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs mt-3 px-3 py-2 rounded-lg"
               style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--error)', border: '1px solid rgba(248,113,113,0.2)' }}>
              {error}
            </p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full mt-4 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{
              background: loading ? 'var(--border)' : 'var(--accent)',
              color: '#fff',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </div>
      </div>
    </div>
  )
}
