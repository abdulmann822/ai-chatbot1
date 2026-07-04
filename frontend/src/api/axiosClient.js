import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// If 401 is returned, clear token and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Auth endpoints ──────────────────────────────────────────────────────────
export const registerUser  = (data) => api.post('/auth/register', data)
export const loginUser     = (data) => api.post('/auth/login', data)
export const getMe         = ()     => api.get('/auth/me')

// ── Chat endpoints ──────────────────────────────────────────────────────────
export const sendMessage   = (data)      => api.post('/chat/send', data)
export const getSessions   = ()          => api.get('/chat/sessions')
export const getSession    = (id)        => api.get(`/chat/sessions/${id}`)
export const deleteSession = (id)        => api.delete(`/chat/sessions/${id}`)

export default api
