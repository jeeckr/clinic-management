// nurse routes (role 'nurse'), all under /perawat. Pages are lazy-loaded; App.jsx mounts them inside <RequireRole><AppLayout/></RequireRole>.
import { createElement, lazy } from 'react'
import { Navigate } from 'react-router-dom'

const pages = {
  '/perawat/dashboard': lazy(() => import('@/pages/nurse/DashboardPage.jsx')),
  '/perawat/pasien': lazy(() => import('@/pages/nurse/PatientListPage.jsx')),
  '/perawat/pasien/igd/:recordId/create': lazy(() => import('@/pages/nurse/IgdFormPage.jsx')),
  '/perawat/pasien/igd/:recordId': lazy(() => import('@/pages/nurse/IgdDetailPage.jsx')),
  '/perawat/pasien/rawat-jalan/:recordId/create': lazy(() => import('@/pages/nurse/OutpatientFormPage.jsx')),
  '/perawat/pasien/rawat-jalan/:recordId': lazy(() => import('@/pages/nurse/OutpatientDetailPage.jsx')),
  '/perawat/pasien/tindakan-lanjutan/:recordId/create': lazy(() => import('@/pages/nurse/FollowUpFormPage.jsx')),
  '/perawat/pasien/tindakan-lanjutan/:recordId': lazy(() => import('@/pages/nurse/FollowUpDetailPage.jsx')),
}

export const role = 'nurse'

const routes = [
  { path: '/perawat', element: <Navigate to="/perawat/dashboard" replace /> },
  ...Object.entries(pages).map(([path, Page]) => ({ path, element: createElement(Page) })),
]

export default routes
