import { useEffect, useState } from 'react'

export default function Toast({ message, type='success', onClose }) {
  const [show, setShow] = useState(Boolean(message))
  useEffect(() => {
    setShow(Boolean(message))
    if (message) {
      const t = setTimeout(() => { setShow(false); onClose && onClose() }, 2000)
      return () => clearTimeout(t)
    }
  }, [message, onClose])
  if (!show) return null
  const base = type==='error' ? 'bg-red-600' : 'bg-green-600'
  return <div className={`fixed bottom-4 right-4 text-white px-4 py-2 rounded ${base}`}>{message}</div>
}
