import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

export default function Products() {
  const [q, setQ] = useState('')
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [price, setPrice] = useState('')
  const [desc, setDesc] = useState('')
  const [qty, setQty] = useState('')
  const [per, setPer] = useState(false)
  const [prodImage, setProdImage] = useState(null)
  const [newCat, setNewCat] = useState('')
  const [newCatImage, setNewCatImage] = useState(null)

  const { data: cats } = useQuery({
    queryKey: ['staff-cats'],
    queryFn: async () => (await api.get('/api/catalog/categories')).data,
  })
  const catList = (cats && Array.isArray(cats.results)) ? cats.results : (Array.isArray(cats) ? cats : [])

  const { data, refetch, isFetching } = useQuery({
    queryKey: ['staff-products', q],
    queryFn: async () => (await api.get(`/api/catalog/staff/products/?search=${encodeURIComponent(q)}`)).data,
  })
  const list = data?.results || []

  const createCategory = async () => {
    if (!newCat.trim()) return
    const r = await api.post('/api/catalog/staff/categories', { name: newCat.trim() })
    const cat = r.data
    if (newCatImage) {
      const form = new FormData()
      form.append('image', newCatImage)
      await api.post(`/api/catalog/staff/upload-category/${cat.id}`, form)
    }
    setNewCat(''); setNewCatImage(null)
  }

  const createProduct = async () => {
    const payload = {
      name,
      category_id: categoryId || undefined,
      price: price || undefined,
      description: desc,
      is_perishable: per,
      qty: qty || undefined,
    }
    const r = await api.post('/api/catalog/staff/products', payload)
    const p = r.data
    if (prodImage) {
      const form = new FormData()
      form.append('image', prodImage)
      await api.post(`/api/catalog/staff/upload-product/${p.id}`, form)
    }
    setName(''); setCategoryId(''); setPrice(''); setDesc(''); setQty(''); setPer(false); setProdImage(null)
    refetch()
  }

  const importFile = async (file) => {
    if (!file) return
    const form = new FormData()
    form.append('file', file)
    await api.post('/api/catalog/staff/import', form)
    refetch()
  }

  const toggleActive = async (id, flag) => {
    await api.patch(`/api/catalog/staff/products/${id}/`, { is_active: flag })
    refetch()
  }

  const rename = async (id, newName) => {
    await api.patch(`/api/catalog/staff/products/${id}/`, { name: newName })
    refetch()
  }

  const reprice = async (id) => {
    const np = prompt('Nouveau prix')
    if (np) { await api.patch(`/api/catalog/staff/products/${id}/`, { price: np }); refetch() }
  }

  const remove = async (id) => {
    if (confirm('Supprimer ce produit ?')) {
      await api.delete(`/api/catalog/staff/products/${id}/`)
      refetch()
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Produits</h1>

      <section className="p-3 border rounded">
        <h2 className="font-semibold mb-2">Créer un produit</h2>
        <div className="grid md:grid-cols-2 gap-2">
          <input className="border p-2" placeholder="Nom" value={name} onChange={e=>setName(e.target.value)} />
          <select className="border p-2" value={categoryId} onChange={e=>setCategoryId(e.target.value)}>
            <option value="">— Sélectionner une catégorie —</option>
            {catList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <textarea className="border p-2 md:col-span-2" placeholder="Description (obligatoire)" value={desc} onChange={e=>setDesc(e.target.value)} />
          <input className="border p-2" placeholder="Prix" value={price} onChange={e=>setPrice(e.target.value)} />
          <input className="border p-2" placeholder="Quantité initiale" value={qty} onChange={e=>setQty(e.target.value)} />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={per} onChange={e=>setPer(e.target.checked)} />
            <span>Produit périssable</span>
          </label>
          <label className="text-sm">Image du produit
            <input type="file" onChange={e=>setProdImage(e.target.files?.[0]||null)} />
          </label>
          <button className="px-3 py-2 bg-gray-200 rounded" onClick={createProduct} disabled={!name || !desc}>Créer</button>
        </div>
      </section>

      <section className="p-3 border rounded">
        <h2 className="font-semibold mb-2">Ajouter une catégorie</h2>
        <div className="grid md:grid-cols-3 gap-2">
          <input className="border p-2" placeholder="Nom de la catégorie" value={newCat} onChange={e=>setNewCat(e.target.value)} />
          <input type="file" onChange={e=>setNewCatImage(e.target.files?.[0]||null)} />
          <button className="px-3 py-2 bg-gray-200 rounded" onClick={createCategory} disabled={!newCat}>Ajouter</button>
        </div>
      </section>

      <div className="flex gap-2">
        <input className="border p-2 flex-1" placeholder="Rechercher des produits" value={q} onChange={e=>setQ(e.target.value)} />
        <button className="px-3 py-2 bg-gray-200 rounded" onClick={()=>refetch()} disabled={isFetching}>Rechercher</button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map(p => (
          <div key={p.id} className="border rounded p-3 space-y-2">
            <input className="border p-1 w-full font-medium" value={p.name} onChange={e=>rename(p.id, e.target.value)} />
            <div className="text-sm text-gray-500">#{p.id} · {p.current_price?.amount} {p.current_price?.currency}</div>
            <div className="text-xs text-gray-500">Actif: {String(p.is_active)} · Stock: {p.qty_available ?? 0} · {p.is_perishable ? 'Périssable' : 'Non périssable'}</div>
            <div className="flex gap-2">
              <button className="px-2 py-1 bg-gray-200 rounded" onClick={()=>toggleActive(p.id, !p.is_active)}>{p.is_active? 'Désactiver':'Activer'}</button>
              <button className="px-2 py-1 bg-gray-200 rounded" onClick={()=>reprice(p.id)}>Changer prix</button>
              <button className="px-2 py-1 bg-red-100 text-red-700 rounded" onClick={()=>remove(p.id)}>Supprimer</button>
            </div>
          </div>
        ))}
        {list.length===0 && <div className="text-gray-500">Aucun produit</div>}
      </div>
    </div>
  )
}
