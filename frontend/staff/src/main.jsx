import React from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './styles.css'
import App from './pages/App'
import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import Products from './pages/Products'
import Inventory from './pages/Inventory'
import Categories from './pages/Categories'
import Analytics from './pages/Analytics'
import Login from './pages/Login'
import ForcePasswordChange from './pages/ForcePasswordChange'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import { AuthProvider } from './auth/AuthProvider'
import ProtectedRoute from './auth/ProtectedRoute'
import RoleRoute from './auth/RoleRoute'

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/reset-password', element: <ResetPassword /> },
  { path: '/force-password-change', element: <ForcePasswordChange /> },
  { element: <ProtectedRoute />, children: [
    { path: '/', element: <App />, children: [
      { index: true, element: <Navigate to="/orders" replace /> },
      { path: 'orders', element: <Dashboard /> },
      { element: <RoleRoute roles={['admin','preparateur']} />, children: [
        { path: 'products', element: <Products /> },
        { path: 'categories', element: <Categories /> },
      ] },
      { path: 'inventory', element: <Inventory /> },
      { element: <RoleRoute roles={['admin']} />, children: [
        { path: 'users', element: <Users /> },
      ] },
      { path: 'analytics', element: <Analytics /> },
    ] },
  ]},
])

const qc = new QueryClient()

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>
)
