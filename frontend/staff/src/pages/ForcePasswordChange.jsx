import { useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthProvider'

export default function ForcePasswordChange() {
  const { user, setUser } = useAuth()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState(null)
  const [ok, setOk] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      await api.patch('/api/auth/change-password', { old_password: oldPassword, new_password: newPassword })
      setOk(true)
      const me = await api.get('/api/auth/me')
      setUser(me.data)
      setTimeout(() => { window.location.href = '/' }, 800)
    } catch (err) {
      const msg = err?.message || 'Erreur'
      setError(msg)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3 border p-6 rounded">
        <h1 className="text-2xl font-bold text-center">Nouveau mot de passe</h1>
        {user && <div className="text-center text-sm">{user.username}</div>}
        {error && <div className="p-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
        {ok && <div className="p-2 bg-green-100 text-green-700 rounded text-sm">Mot de passe mis à jour</div>}
        <input className="border p-2 w-full" placeholder="Mot de passe actuel" type="password" value={oldPassword} onChange={e=>setOldPassword(e.target.value)} />
        <input className="border p-2 w-full" placeholder="Nouveau mot de passe" type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} />
        <button className="w-full px-3 py-2 bg-[#E30613] text-white rounded">Enregistrer</button>
      </form>
    </div>
  )
}
