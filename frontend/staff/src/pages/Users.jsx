import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

export default function Users() {
  const [q, setQ] = useState('')
  const [form, setForm] = useState({ username: '', email: '', phone: '', role: 'preparateur', password: '' })
  const qc = useQueryClient()
  const [tab, setTab] = useState('staff') // 'staff' | 'clients'
  const { data, refetch, isFetching } = useQuery({
    queryKey: ['admin-users', q],
    queryFn: async () => (await api.get(`/api/accounts/admin/users?q=${encodeURIComponent(q)}`)).data,
  })
  const all = data?.results || data || []
  const list = tab==='clients' ? all.filter(u=>u.role==='client') : all.filter(u=>u.role!=='client')

  const createUser = useMutation({
    mutationFn: async () => (await api.post('/api/accounts/admin/users', form)).data,
    onSuccess: () => { setForm({ username: '', email: '', phone: '', role: 'preparateur', password: '' }); qc.invalidateQueries({ queryKey: ['admin-users'] }) }
  })

  const updateUser = useMutation({
    mutationFn: async ({ id, payload }) => (await api.patch(`/api/accounts/admin/users/${id}`, payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] })
  })

  const deleteUser = useMutation({
    mutationFn: async (id) => (await api.delete(`/api/accounts/admin/users/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] })
  })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Utilisateurs</h1>

      <div className="flex gap-2">
        <button className={`px-3 py-1 rounded ${tab==='staff'?'bg-[#E30613] text-white':'bg-gray-200'}`} onClick={()=>setTab('staff')}>Membres du staff</button>
        <button className={`px-3 py-1 rounded ${tab==='clients'?'bg-[#E30613] text-white':'bg-gray-200'}`} onClick={()=>setTab('clients')}>Clients</button>
      </div>

      {tab==='staff' && (
      <section className="p-3 border rounded">
        <h2 className="font-semibold mb-2">Créer un utilisateur staff</h2>
        <div className="grid md:grid-cols-6 gap-2">
          <input className="border p-2" placeholder="Username" value={form.username} onChange={e=>setForm(f=>({...f, username:e.target.value}))} />
          <input className="border p-2" placeholder="Email" value={form.email} onChange={e=>setForm(f=>({...f, email:e.target.value}))} />
          <input className="border p-2" placeholder="Téléphone" value={form.phone} onChange={e=>setForm(f=>({...f, phone:e.target.value}))} />
          <select className="border p-2" value={form.role} onChange={e=>setForm(f=>({...f, role:e.target.value}))}>
            <option value="preparateur">Préparateur</option>
            <option value="caissier">Caissier</option>
            <option value="admin">Admin</option>
          </select>
          <input className="border p-2" type="password" placeholder="Mot de passe initial" value={form.password} onChange={e=>setForm(f=>({...f, password:e.target.value}))} />
          <button className="px-3 py-2 bg-gray-200 rounded" disabled={createUser.isPending} onClick={()=>createUser.mutate()}>Créer</button>
        </div>
      </section>
      )}

      <div className="flex gap-2">
        <input className="border p-2 flex-1" placeholder="Rechercher (nom, email, téléphone)" value={q} onChange={e=>setQ(e.target.value)} />
        <button className="px-3 py-2 bg-gray-200 rounded" onClick={()=>refetch()} disabled={isFetching}>Rechercher</button>
      </div>
      <div className="overflow-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left border-b"><th className="p-2">#</th><th className="p-2">Username</th><th className="p-2">Email</th><th className="p-2">Téléphone</th><th className="p-2">Rôle</th><th className="p-2">Actif</th><th className="p-2">Must change</th><th className="p-2">Actions</th></tr>
          </thead>
          <tbody>
            {list.map(u => (
              <tr key={u.id} className="border-b">
                <td className="p-2">{u.id}</td>
                <td className="p-2">{u.username}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.phone}</td>
                <td className="p-2">
                  <select className="border p-1" value={u.role} onChange={e=>updateUser.mutate({ id: u.id, payload: { role: e.target.value } })}>
                    <option value="preparateur">Préparateur</option>
                    <option value="caissier">Caissier</option>
                    <option value="admin">Admin</option>
                    <option value="client">Client</option>
                  </select>
                </td>
                <td className="p-2">
                  <input type="checkbox" checked={u.is_active} onChange={e=>updateUser.mutate({ id: u.id, payload: { is_active: e.target.checked } })} />
                </td>
                <td className="p-2">{String(u.must_change_password)}</td>
                <td className="p-2 flex gap-2">
                  <button className="px-2 py-1 bg-gray-200 rounded" onClick={()=>{
                    const np = prompt('Nouveau mot de passe')
                    if (np) updateUser.mutate({ id: u.id, payload: { password: np } })
                  }}>Reset MDP</button>
                  <button className="px-2 py-1 bg-red-100 text-red-700 rounded" onClick={()=>{
                    if (confirm('Supprimer cet utilisateur ?')) deleteUser.mutate(u.id)
                  }}>Supprimer</button>
                </td>
              </tr>
            ))}
            {list.length===0 && (
              <tr><td className="p-3 text-gray-500" colSpan={8}>Aucun utilisateur</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
