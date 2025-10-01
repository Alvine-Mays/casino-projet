import React from "react";
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

export default function Home() {
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/api/catalog/categories')).data,
  })
  const [cat, setCat] = React.useState(null)
  const { data: products } = useQuery({
    queryKey: ['products', cat],
    queryFn: async () => (await api.get(`/api/catalog/products?is_active=true${cat?`&category=${cat}`:''}`)).data,
  })

  return (
    <div>
      <div className="bg-[#0641E3FF] text-white p-6 rounded mb-4">
        <h1 className="text-5xl font-bold">Click & Collect Brazzaville</h1>
        <p>Commandez en ligne, retirez en magasin.</p>
      </div>
      <h2 className="text-xl font-semibold mb-2" style={{color:'#0641E3FF'}}>Catégories</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
        {categories?.results?.map((c) => (
          <button key={c.id} className="border p-3 rounded text-center hover:shadow" onClick={()=>setCat(c.id)}>
            <div className="w-full h-24 bg-gray-100 rounded mb-2 overflow-hidden">
              {c.image_url ? (
                <img src={c.image_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">(cat.)</div>
              )}
            </div>
            <div>{c.name}</div>
          </button>
        ))}

      </div>
      <h2 className="text-xl font-semibold mb-2" style={{color:'#0641E3FF'}}>Produits</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {products?.results?.map((p) => (
          <Link to={`/product/${p.id}`} key={p.id} className="border rounded p-3 hover:shadow">
            <div className="font-medium">{p.name}</div>
            <div className="text-sm text-gray-500">{p.current_price?.amount} XAF</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
