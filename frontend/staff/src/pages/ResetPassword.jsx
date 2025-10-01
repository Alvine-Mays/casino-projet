import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const [newPassword, setNewPassword] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      await api.post('/api/auth/password-reset/confirm', { token, new_password: newPassword })
      setDone(true)
      setTimeout(()=>{ window.location.href = '/login' }, 800)
    } catch (err) {
      setError(err?.message || 'Erreur')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3 border p-6 rounded">
        <h1 className="text-2xl font-bold text-center">Réinitialiser le mot de passe</h1>
        {error && <div className="p-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
        {done ? (
          <div className="text-sm text-green-700 bg-green-100 p-2 rounded">Mot de passe mis à jour. Vous pouvez vous connecter.</div>
        ) : (
          <>
            <input className="border p-2 w-full" type="password" placeholder="Nouveau mot de passe" value={newPassword} onChange={e=>setNewPassword(e.target.value)} />
            <button className="w-full px-3 py-2 bg-[#E30613] text-white rounded">Valider</button>
          </>
        )}
      </form>
    </div>
  )
}
