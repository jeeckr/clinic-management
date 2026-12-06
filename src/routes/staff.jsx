// staff routes (role 'staff'), all under /staff. Pages are lazy-loaded; App.jsx mounts them inside <RequireRole><AppLayout/></RequireRole>.
import { createElement, lazy } from 'react'
import { Navigate } from 'react-router-dom'

const pages = {
  '/staff/dashboard': lazy(() => import('@/pages/staff/DashboardPage.jsx')),
  '/staff/pasien': lazy(() => import('@/pages/staff/PatientListPage.jsx')),
  '/staff/pasien/:id': lazy(() => import('@/pages/staff/PatientDetailPage.jsx')),
  '/staff/pasien/:id/ubah': lazy(() => import('@/pages/staff/PatientEditPage.jsx')),
  '/staff/pendaftaran-pasien': lazy(() => import('@/pages/staff/PatientRegistrationPage.jsx')),
  '/staff/surat-klinik': lazy(() => import('@/pages/staff/ClinicLetterPage.jsx')),
  '/staff/surat/:type/:id/preview': lazy(() => import('@/pages/staff/CertificatePreviewPage.jsx')),
}

export const role = 'staff'

const routes = [
  { path: '/staff', element: <Navigate to="/staff/dashboard" replace /> },
  ...Object.entries(pages).map(([path, Page]) => ({ path, element: createElement(Page) })),
]

export default routes
