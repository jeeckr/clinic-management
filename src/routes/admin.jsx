// admin routes (role 'admin'), all under /admin. Pages are lazy-loaded; App.jsx mounts them inside <RequireRole><AppLayout/></RequireRole>.
import { createElement, lazy } from 'react'
import { Navigate } from 'react-router-dom'

const pages = {
  '/admin/dashboard': lazy(() => import('@/pages/admin/DashboardPage.jsx')),
  '/admin/agama': lazy(() => import('@/pages/admin/ReligionPage.jsx')),
  '/admin/pekerjaan': lazy(() => import('@/pages/admin/JobPage.jsx')),
  '/admin/obat': lazy(() => import('@/pages/admin/DrugPage.jsx')),
  '/admin/obat/:drugId/stok': lazy(() => import('@/pages/admin/DrugStockPage.jsx')),
  '/admin/penyakit': lazy(() => import('@/pages/admin/DiseasePage.jsx')),
  '/admin/tingkat-nyeri': lazy(() => import('@/pages/admin/PainLevelPage.jsx')),
  '/admin/posisi-nyeri': lazy(() => import('@/pages/admin/PainPositionPage.jsx')),
  '/admin/kode-icd': lazy(() => import('@/pages/admin/IcdCodePage.jsx')),
  '/admin/user/administrasi': lazy(() => import('@/pages/admin/StaffUserPage.jsx')),
  '/admin/user/perawat': lazy(() => import('@/pages/admin/NurseUserPage.jsx')),
  '/admin/user/dokter': lazy(() => import('@/pages/admin/DoctorUserPage.jsx')),
  '/admin/user/apoteker': lazy(() => import('@/pages/admin/PharmacyUserPage.jsx')),
}

export const role = 'admin'

const routes = [
  { path: '/admin', element: <Navigate to="/admin/dashboard" replace /> },
  ...Object.entries(pages).map(([path, Page]) => ({ path, element: createElement(Page) })),
]

export default routes
