import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROLE_LABEL } from '@/config/clinic.js'
import { actions } from '@/store/clinicStore.js'
import { notify } from '@/components/Toast.jsx'

const initials = (name = '') =>
  name.replace(/^(dr\.|ns\.|apt\.)\s*/i, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

/** Top bar: mobile menu button, fullscreen toggle and the profile dropdown with logout. */
export default function Navbar({ user, onOpenMobile }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen?.()
  }

  const logout = () => {
    actions.logout()
    notify.success('Anda telah keluar.')
    navigate('/login', { replace: true })
  }

  return (
    <nav className="nav navbar navbar-expand-xl navbar-light iq-navbar pt-2 pb-2 px-2 no-print" id="boxid">
      <div className="container-fluid navbar-inner">
        <div className="d-flex flex-grow-1 align-items-center justify-content-between">
          <div className="d-flex align-items-center">
            <button type="button" className="btn btn-link nav-link d-block d-xl-none p-0" onClick={onOpenMobile} aria-label="Buka menu">
              <div className="main-circle"><i className="ri-menu-line" /></div>
            </button>
          </div>
          <ul className="list-unstyled d-flex justify-content-end align-items-center mb-0">
            <li className="nav-item iq-full-screen d-none d-xl-block">
              <button type="button" className="btn btn-link nav-link" onClick={toggleFullscreen} aria-label="Layar penuh">
                <i className={fullscreen ? 'ri-fullscreen-exit-line' : 'ri-fullscreen-line'} />
              </button>
            </li>
            <li className={`nav-item dropdown ${open ? 'show' : ''}`} ref={ref}>
              <button
                type="button"
                className="btn btn-link nav-link d-flex align-items-center gap-3 text-decoration-none"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                <span className="avatar-initials" aria-hidden="true">{initials(user.name)}</span>
                <div className="caption d-none d-lg-block text-center">
                  <h6 className="mb-0 line-height">{user.name}</h6>
                  <span className="font-size-12">{ROLE_LABEL[user.role]}</span>
                </div>
              </button>
              <div className={`p-0 sub-drop dropdown-menu dropdown-menu-end ${open ? 'show' : ''}`} style={open ? { position: 'absolute', right: 0, top: '100%' } : undefined}>
                <div className="m-0 card">
                  <div className="p-0 card-body">
                    <div className="px-3 pt-3 pb-1 d-lg-none text-center">
                      <h6 className="mb-0">{user.name}</h6>
                      <span className="font-size-12">{ROLE_LABEL[user.role]}</span>
                    </div>
                    <div className="iq-sub-card d-flex justify-content-center">
                      <button type="button" className="btn btn-primary-subtle w-100" onClick={logout}>
                        Sign out
                        <i className="ri-login-box-line ms-2" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
