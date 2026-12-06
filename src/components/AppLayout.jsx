import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import useAuth from '@/hooks/useAuth.js'
import Sidebar from '@/components/Sidebar.jsx'
import Navbar from '@/components/Navbar.jsx'
import Footer from '@/components/Footer.jsx'
import Preloader from '@/components/Preloader.jsx'

/**
 * Authenticated shell: preloader, role sidebar, navbar, page outlet and footer.
 * Used as a layout route inside <RequireRole>; pages render into <Outlet />.
 */
export default function AppLayout() {
  const user = useAuth()
  const { pathname } = useLocation()
  const [mini, setMini] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 450)
    return () => clearTimeout(t)
  }, [])

  // scroll to top on navigation (the drawer closes itself when a sidebar link is clicked)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (!user) return null

  return (
    <>
      <Preloader show={loading} />
      <div className="wrapper">
        <Sidebar
          role={user.role}
          mini={mini}
          mobileOpen={mobileOpen}
          onToggleMini={() => setMini((v) => !v)}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <main className="main-content content-page">
          <div className="position-relative">
            <Navbar user={user} onOpenMobile={() => setMobileOpen(true)} />
          </div>
          <div className="content-inner container-fluid pb-0" id="page_layout">
            <div className="row">
              <div className="col-sm-12">
                <Suspense fallback={<div className="py-5 text-center"><div className="spinner-border text-primary" role="status" /></div>}>
                  <Outlet />
                </Suspense>
              </div>
            </div>
          </div>
          <Footer />
        </main>
        <div className={`screen-darken no-print ${mobileOpen ? 'active' : ''}`} onClick={() => setMobileOpen(false)} />
      </div>
    </>
  )
}
