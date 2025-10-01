import { useEffect } from 'react'

export default function GoogleButton({ onCredential, clientId }) {
  useEffect(() => {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.defer = true
    s.onload = () => {
      /* global google */
      if (window.google && clientId) {
        window.google.accounts.id.initialize({ client_id: clientId, callback: (resp) => onCredential && onCredential(resp.credential) })
        window.google.accounts.id.renderButton(document.getElementById('gbtn'), { theme: 'outline', size: 'large' })
      }
    }
    document.body.appendChild(s)
    return () => { try { document.body.removeChild(s) } catch {} }
  }, [onCredential, clientId])
  return <div id="gbtn" />
}
