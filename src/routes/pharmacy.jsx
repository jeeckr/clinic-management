// pharmacy routes (role 'pharmacy'), all under /apoteker. Pages are lazy-loaded; App.jsx mounts them inside <RequireRole><AppLayout/></RequireRole>.
import { createElement, lazy } from 'react'
import { Navigate } from 'react-router-dom'

const pages = {
  '/apoteker/dashboard': lazy(() => import('@/pages/pharmacy/DashboardPage.jsx')),
  '/apoteker/resep-obat': lazy(() => import('@/pages/pharmacy/RecipeListPage.jsx')),
  '/apoteker/resep-obat/:recordId': lazy(() => import('@/pages/pharmacy/RecipeDetailPage.jsx')),
  '/apoteker/histori-mutasi-obat': lazy(() => import('@/pages/pharmacy/DrugMutationHistoryPage.jsx')),
}

export const role = 'pharmacy'

const routes = [
  { path: '/apoteker', element: <Navigate to="/apoteker/dashboard" replace /> },
  ...Object.entries(pages).map(([path, Page]) => ({ path, element: createElement(Page) })),
]

export default routes
