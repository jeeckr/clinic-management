import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '@/hooks/useAuth.js'
import { ROLE_HOME } from '@/store/constants.js'

/** Route guard. role: 'admin' | 'staff' | 'nurse' | 'doctor' | 'pharmacy'. Wrong role -> that user's own home. */
export default function RequireRole({ role, children }) {
  const user = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (user.role !== role) return <Navigate to={ROLE_HOME[user.role]} replace />
  return children
}
