import { useState } from 'react'
import { api } from '../lib/api'

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      await api.post('/api/auth/password-reset/request', { identifier })
      setDone(true)
    } catch (err) {
      setError(err?.message || 'Erreur')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3 border p-6 rounded">
        <h1 className="text-2xl font-bold text-center">Mot de passe oublié</h1>
        {done ? (
          <div className="text-sm text-green-700 bg-green-100 p-2 rounded">Si un compte correspond, un email a été envoyé.</div>
        ) : (
          <>
            {error && <div className="p-2 bg-red-100 text-red-700 rounded text-sm">{error}</div>}
            <input className="border p-2 w-full" placeholder="Email ou nom d'utilisateur" value={identifier} onChange={e=>setIdentifier(e.target.value)} />
            <button className="w-full px-3 py-2 bg-[#E30613] text-white rounded">Envoyer</button>
          </>
        )}
      </form>
    </div>
  )
}
