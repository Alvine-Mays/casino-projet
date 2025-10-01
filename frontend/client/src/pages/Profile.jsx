import React from "react";
import useMe from '../hooks/useMe'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

const STATUSES = ['CREATED','PAID','IN_PREPARATION','READY_FOR_PICKUP','PICKED_UP','CANCELLED_NOT_COLLECTED','CLOSED']

export default function Profile() {
  const { data: me, refetch } = useMe(true)
  const { data: orders } = useQuery({ queryKey: ['myorders'], queryFn: async () => (await api.get('/api/orders/mine')).data })
  const list = orders?.results || []
  const counts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: list.filter(o=>o.status===s).length }), {})

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold mb-2">Mon profil</h1>
        <div className="flex items-center gap-4 mb-4">
          <Avatar url={me?.avatar_url} name={me?.first_name||me?.username} />
          <AvatarUpload onDone={refetch} />
        </div>
        <ProfileForm me={me} onSaved={refetch} />
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Résumé des commandes</h2>
        <div className="grid md:grid-cols-3 gap-3">
          <Stat title="Total" value={list.length} />
          {STATUSES.map(s => <Stat key={s} title={s} value={counts[s] || 0} />)}
        </div>
        <h3 className="text-lg font-semibold mt-4 mb-2">Dernières commandes</h3>
        <ul className="divide-y">
          {list.slice(0,5).map(o => (
            <li key={o.id} className="py-3 flex justify-between items-center">
              <div>
                <div className="font-medium">Commande #{o.id}</div>
                <div className="text-sm text-gray-500">{o.total_amount} {o.currency} · {o.status_label || o.status}</div>
              </div>
              <a href={`/confirmation/${o.id}`} className="px-3 py-1 bg-gray-200 rounded">Détails</a>
            </li>
          ))}
          {list.length===0 && <li className="py-3 text-gray-500">Aucune commande pour le moment.</li>}
        </ul>
      </section>
    </div>
  )
}

function Avatar({ url, name }) {
  if (!url) {
    return (
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-400">
        <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    )
  }
  return <img src={url} alt={name||'avatar'} className="w-16 h-16 rounded-full object-cover" />
}

function AvatarUpload({ onDone }) {
  const upload = async (file) => {
    const form = new FormData()
    form.append('image', file)
    await api.post('/api/auth/me/avatar', form)
    onDone && onDone()
  }
  return (
    <label className="text-sm px-3 py-1 bg-gray-200 rounded cursor-pointer">
      Changer l’avatar
      <input type="file" className="hidden" onChange={(e)=> e.target.files?.[0] && upload(e.target.files[0])} />
    </label>
  )
}

function ProfileForm({ me, onSaved }) {
  const [first_name, setFirst] = React.useState(me?.first_name||'')
  const [last_name, setLast] = React.useState(me?.last_name||'')
  const [email, setEmail] = React.useState(me?.email||'')
  const [phone, setPhone] = React.useState(me?.phone||'')
  const [msg, setMsg] = React.useState('')

  const save = async (e) => {
    e.preventDefault()
    setMsg('')
    try {
      const r = await api.patch('/api/auth/me', { first_name, last_name, email, phone })
      setMsg(r.data?.message || 'Profil mis à jour')
      onSaved && onSaved()
    } catch (err) {
      setMsg(err?.message || 'Erreur')
    }
  }

  return (
    <form onSubmit={save} className="grid md:grid-cols-2 gap-4">
      <FieldEdit label="Prénom" value={first_name} onChange={setFirst} />
      <FieldEdit label="Nom" value={last_name} onChange={setLast} />
      <FieldEdit label="Email" type="email" value={email} onChange={setEmail} />
      <FieldEdit label="Téléphone" type="text" inputMode="numeric" pattern="[0-9]*" value={phone||''} onChange={setPhone} />
      <div className="md:col-span-2 flex items-center gap-3">
        <button className="px-3 py-2 bg-gray-200 rounded" type="submit">Enregistrer</button>
        {msg && <div className="text-sm text-gray-600">{msg}</div>}
      </div>
    </form>
  )
}

function FieldEdit({ label, value, onChange, type='text', inputMode, pattern }) {
  return (
    <div className="p-3 border rounded">
      <div className="text-sm text-gray-500">{label}</div>
      <input className="w-full p-2 border mt-1" type={type} inputMode={inputMode} pattern={pattern} value={value} onChange={e=>onChange(e.target.value)} />
    </div>
  )
}

function Stat({ title, value }) {
  return (
    <div className="p-3 border rounded bg-gray-50">
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-xl font-bold">{value}</div>
    </div>
  )
}
