import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, saveSession, clearSession, getSession } from '../lib/api'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadMe = useCallback(async () => {
    try {
      const res = await api.get('/api/auth/me')
      setUser(res.data)
      try { localStorage.setItem('staffUser', JSON.stringify(res.data)) } catch {}
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const sess = getSession()
    if (sess?.tokens?.access) loadMe()
    else setLoading(false)
  }, [loadMe])

  const login = async (username, password) => {
    const res = await api.post('/api/auth/login', { username, password })
    saveSession({ access: res.data.access, refresh: res.data.refresh }, res.data.user)
    setUser(res.data.user)
    return res.data.user
  }

  const logout = async () => {
    try {
      const sess = getSession()
      if (sess?.tokens?.refresh) await api.post('/api/auth/logout', { refresh: sess.tokens.refresh })
    } catch {}
    clearSession()
    setUser(null)
  }

  const refresh = async () => {
    const sess = getSession()
    if (!sess?.tokens?.refresh) throw new Error('No refresh token')
    const r = await api.post('/api/auth/refresh', { refresh: sess.tokens.refresh })
    const t = { ...sess.tokens, access: r.data.access }
    saveSession(t, user)
    return t.access
  }

  return (
    <AuthCtx.Provider value={{ user, setUser, loading, login, logout, refresh }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAuth() {
  return useContext(AuthCtx)
}
