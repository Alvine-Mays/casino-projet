import axios from 'axios'

export const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
})

function getTokens() {
  try {
    const raw = localStorage.getItem('staffTokens')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function setTokens(t) {
  if (t) localStorage.setItem('staffTokens', JSON.stringify(t))
  else localStorage.removeItem('staffTokens')
}

let refreshing = null

api.interceptors.request.use(cfg => {
  const t = getTokens()
  if (t?.access) cfg.headers['Authorization'] = `Bearer ${t.access}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  async error => {
    const { config, response } = error || {}
    if (!response) throw error
    if (response.status === 401 && !config._retry) {
      const t = getTokens()
      if (t?.refresh) {
        try {
          if (!refreshing) {
            refreshing = api.post('/api/auth/refresh', { refresh: t.refresh }).then(res => {
              const nt = { ...t, access: res.data.access }
              setTokens(nt)
              refreshing = null
              return nt.access
            }).catch(e => { refreshing = null; throw e })
          }
          const newAccess = await refreshing
          config._retry = true
          config.headers['Authorization'] = `Bearer ${newAccess}`
          return api(config)
        } catch {
          setTokens(null)
          window.location.href = '/login'
        }
      } else {
        setTokens(null)
        window.location.href = '/login'
      }
    }
    const payload = response?.data || {}
    let message = payload.message || payload.detail || 'Erreur'
    if (response.status === 401) message = 'Session expirée — veuillez vous reconnecter'
    if (response.status === 403) message = 'Accès refusé'
    const norm = {
      code: payload.code || 'ERROR',
      message,
      details: payload.details || {},
      status: response.status,
    }
    return Promise.reject(norm)
  }
)

export function saveSession(tokens, user) {
  setTokens(tokens)
  try { localStorage.setItem('staffUser', JSON.stringify(user || null)) } catch {}
}

export function clearSession() {
  setTokens(null)
  localStorage.removeItem('staffUser')
}

export function getSession() {
  let user = null
  try { user = JSON.parse(localStorage.getItem('staffUser')) } catch {}
  return { tokens: getTokens(), user }
}
