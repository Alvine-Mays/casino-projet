import { useState } from 'react'
import { useAuth } from '../auth/AuthProvider'

export default function Login() {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(username, password)
      window.location.href = '/'
    } catch (err) {
      setError(err.message || 'Identifiants invalides')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-3 border p-6 rounded">
        <h1 className="text-2xl font-bold text-center">Connexion Staff</h1>
        {error && <div className="p-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
        <input className="border p-2 w-full" placeholder="Nom d'utilisateur" value={username} onChange={e=>setUsername(e.target.value)} />
        <input className="border p-2 w-full" placeholder="Mot de passe" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="w-full px-3 py-2 bg-[#E30613] text-white rounded" disabled={loading}>{loading? 'Connexion...' : 'Se connecter'}</button>
        <a className="text-sm text-[#E30613] underline block text-center" href="/forgot-password">Mot de passe oublié ?</a>
      </form>
    </div>
  )
}
