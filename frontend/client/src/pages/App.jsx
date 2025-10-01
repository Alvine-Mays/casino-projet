import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getAccess, logout } from '../auth'
import useMe from '../hooks/useMe'

export default function App() {
  const nav = useNavigate()
  const [authed, setAuthed] = useState(!!getAccess())
  const { data: me, refetch } = useMe(authed)
  useEffect(() => {
    const update = () => { setAuthed(!!getAccess()); refetch() }
    window.addEventListener('auth-changed', update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener('auth-changed', update)
      window.removeEventListener('storage', update)
    }
  }, [refetch])
  const onLogout = () => { logout(); nav('/') }
  return (
    <div>
      <header className="border-b">
        <div className="max-w-5xl mx-auto flex items-center justify-between p-4">
          <Link to="/" className="text-3xl font-bold" style={{color:'#E30606FF'}}>Géant Casino</Link>
          <nav className="flex items-center gap-4">
            <Link to="/" style={{color:'#FFFFFFFF'}} className="bg-[#0641E3FF] text-white p-1 rounded mb-1 text-1xl font-bold">Accueil</Link>
            <Link to="/cart">Panier</Link>
            <Link to="/orders">Mes commandes</Link>
            {authed ? (
              <>
                <Link to="/profile" className="flex items-center gap-2 text-gray-700">
                  {me?.avatar_url ? <img src={me.avatar_url} alt="avatar" className="w-8 h-8 rounded-full object-cover"/> : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-400">
                      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6" stroke="currentColor" strokeWidth="1.5"/>
                    </svg>
                  )}
                  <span>Bienvenue, {me?.first_name || me?.username || 'client'}</span>
                </Link>
                <button onClick={onLogout} className="px-3 py-1 rounded bg-gray-200">Déconnexion</button>
              </>
            ) : (
              <>
                <Link to="/signin">Connexion</Link>
                <Link to="/signup">Inscription</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-4">
        <Outlet />
      </main>
      <footer className="border-t text-center text-sm p-4 text-gray-500">© {new Date().getFullYear()} Géant Casino</footer>
    </div>
  )
}
