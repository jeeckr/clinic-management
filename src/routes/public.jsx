// Public routes (no layout, no guard). Each route group exports [{ path, element }].
import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import useAuth from '@/hooks/useAuth.js'
import { ROLE_HOME } from '@/store/constants.js'

const LoginPage = lazy(() => import('@/pages/public/LoginPage.jsx'))

/** "/" -> role home when logged in, otherwise /login. */
function Home() {
  const user = useAuth()
  return <Navigate to={user ? ROLE_HOME[user.role] : '/login'} replace />
}

const routes = [
  { path: '/', element: <Home /> },
  { path: '/login', element: <LoginPage /> },
]

export default routes
