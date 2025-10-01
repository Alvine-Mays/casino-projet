import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

export default function ProductDetail() {
  const { id } = useParams()
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => (await api.get(`/api/catalog/products/${id}`)).data,
  })
  const { data: cart } = useQuery({ queryKey: ['cart'], queryFn: async () => (await api.get('/api/orders/cart')).data })
  const add = useMutation({
    mutationFn: async (qty) => (await api.post('/api/orders/cart/items', { product_id: id, quantity: qty })).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] })
  })
  const rate = useMutation({
    mutationFn: async (rating) => (await api.post('/api/catalog/reviews', { product: id, rating, comment: '' })).data,
  })
  if (!data) return null
  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2">
        <div className="bg-gray-100 h-64 rounded mb-3 overflow-hidden">
          {data.images?.[0]?.image_url ? <img src={data.images[0].image_url} alt="" className="w-full h-full object-cover"/> : null}
        </div>
        <h1 className="text-2xl font-bold mb-2">{data.name}</h1>
        <div className="text-lg mb-2">{data.current_price?.amount} XAF</div>
        <div className="text-sm text-gray-600 mb-2">Stock: {data.qty_available ?? 0} · {data.is_perishable ? 'Périssable' : 'Non périssable'}</div>
        <p className="mb-4 whitespace-pre-wrap">{data.description}</p>
        <div className="flex items-center gap-2 mb-4">
          <span>Noter:</span>
          {[1,2,3,4,5].map(s => (
            <button key={s} className="text-yellow-500" onClick={()=>rate.mutate(s)}>★</button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input type="number" min="1" defaultValue={1} id="qty" className="border p-2 w-24" />
          <button className="btn-primary" onClick={() => {
            const qty = parseInt(document.getElementById('qty').value||'1', 10)
            add.mutate(qty)
          }}>Ajouter au panier</button>
        </div>
      </div>
      <aside className="p-3 border rounded bg-gray-50">
        <div className="font-semibold mb-2">Mon panier</div>
        <div className="text-sm text-gray-600 mb-2">Articles: {cart?.items?.reduce((t, it)=>t+it.quantity,0) || 0}</div>
        <Link to="/cart" className="btn-primary w-full inline-block text-center">Voir mon panier</Link>
      </aside>
    </div>
  )
}
