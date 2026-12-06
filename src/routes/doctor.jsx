// doctor routes (role 'doctor'), all under /dokter. Pages are lazy-loaded; App.jsx mounts them inside <RequireRole><AppLayout/></RequireRole>.
import { createElement, lazy } from 'react'
import { Navigate } from 'react-router-dom'

const pages = {
  '/dokter/dashboard': lazy(() => import('@/pages/doctor/DashboardPage.jsx')),
  '/dokter/pasien': lazy(() => import('@/pages/doctor/PatientListPage.jsx')),
  '/dokter/pasien/:id': lazy(() => import('@/pages/doctor/PatientDetailPage.jsx')),
  '/dokter/pasien/:patientId/rekam-medik/:recordId': lazy(() => import('@/pages/doctor/MedicalRecordDetailPage.jsx')),
  '/dokter/igd/:recordId/create': lazy(() => import('@/pages/doctor/IgdFormPage.jsx')),
  '/dokter/igd/:recordId': lazy(() => import('@/pages/doctor/IgdDetailPage.jsx')),
  '/dokter/rawat-jalan/:recordId/create': lazy(() => import('@/pages/doctor/OutpatientFormPage.jsx')),
  '/dokter/rawat-jalan/:recordId': lazy(() => import('@/pages/doctor/OutpatientDetailPage.jsx')),
  '/dokter/igd/ubah-resep/:recordId': lazy(() => import('@/pages/doctor/ChangeRecipeIgdPage.jsx')),
  '/dokter/rawat-jalan/ubah-resep/:recordId': lazy(() => import('@/pages/doctor/ChangeRecipeOutpatientPage.jsx')),
  '/dokter/obat': lazy(() => import('@/pages/doctor/DrugListPage.jsx')),
}

export const role = 'doctor'

const routes = [
  { path: '/dokter', element: <Navigate to="/dokter/dashboard" replace /> },
  ...Object.entries(pages).map(([path, Page]) => ({ path, element: createElement(Page) })),
]

export default routes
