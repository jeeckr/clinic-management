import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/AppLayout.jsx'
import RequireRole from '@/components/RequireRole.jsx'
import { ConfirmProvider } from '@/components/ConfirmModal.jsx'
import { ToastHost } from '@/components/Toast.jsx'
import NotFoundPage from '@/pages/NotFoundPage.jsx'
import publicRoutes from '@/routes/public.jsx'
import adminRoutes from '@/routes/admin.jsx'
import staffRoutes from '@/routes/staff.jsx'
import nurseRoutes from '@/routes/nurse.jsx'
import doctorRoutes from '@/routes/doctor.jsx'
import pharmacyRoutes from '@/routes/pharmacy.jsx'

// Every role group is mounted once as a layout route: guard (RequireRole) -> shell (AppLayout) -> page (<Outlet/>).
const roleGroups = [
  ['admin', adminRoutes],
  ['staff', staffRoutes],
  ['nurse', nurseRoutes],
  ['doctor', doctorRoutes],
  ['pharmacy', pharmacyRoutes],
]

export default function App() {
  return (
    <ConfirmProvider>
      <Suspense fallback={null}>
        <Routes>
          {publicRoutes.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
          {roleGroups.map(([role, routes]) => (
            <Route
              key={role}
              element={
                <RequireRole role={role}>
                  <AppLayout />
                </RequireRole>
              }
            >
              {routes.map(({ path, element }) => (
                <Route key={path} path={path} element={element} />
              ))}
            </Route>
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      <ToastHost />
    </ConfirmProvider>
  )
}
