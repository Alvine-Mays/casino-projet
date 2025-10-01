import React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthProvider'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace state={{ from: loc }} />
  if (user.must_change_password && loc.pathname !== '/force-password-change') return <Navigate to="/force-password-change" replace />
  return <Outlet />
}
