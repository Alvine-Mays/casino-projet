export default function ErrorBanner({ error }) {
  if (!error) return null
  const msg = typeof error === 'string' ? error : (error.message || 'Erreur')
  return <div className="p-2 bg-red-100 text-red-700 rounded text-sm">{msg}</div>
}
