import { Link } from 'react-router-dom'
import useAuth from '@/hooks/useAuth.js'
import { ROLE_HOME } from '@/store/constants.js'

export default function NotFoundPage() {
  const user = useAuth()
  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center min-vh-100 p-4">
      <h1 className="display-1 fw-bold text-primary">404</h1>
      <h4 className="mb-2">Halaman tidak ditemukan</h4>
      <p className="text-muted">Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.</p>
      <Link to={user ? ROLE_HOME[user.role] : '/login'} className="btn btn-primary">
        {user ? 'Kembali ke Dashboard' : 'Ke Halaman Login'}
      </Link>
    </div>
  )
}
