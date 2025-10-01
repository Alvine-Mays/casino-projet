import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthProvider'

export default function RoleRoute({ roles }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.must_change_password) return <Navigate to="/force-password-change" replace />
  if (roles && !roles.includes(user.role) && user.role !== 'admin') return <Navigate to="/" replace />
  return <Outlet />
}
