import { Link, useLocation } from 'react-router-dom'
import { CLINIC } from '@/config/clinic.js'
import { MENUS, isActive } from '@/config/menus.js'
import { ROLE_HOME } from '@/store/constants.js'

/**
 * Sidebar built from config/menus.js.
 * mini: icon rail on desktop (expands on hover) | mobileOpen: off-canvas drawer below 1200px.
 */
export default function Sidebar({ role, mini, mobileOpen, onToggleMini, onCloseMobile }) {
  const { pathname } = useLocation()
  const items = MENUS[role] ?? []

  const cls = [
    'sidebar sidebar-base sidebar-default navs-pill-all sidebar-color no-print',
    mini && 'sidebar-mini sidebar-hover',
    mobileOpen && 'mobile-open',
  ].filter(Boolean).join(' ')

  return (
    <aside className={cls} id="main-sidebar" aria-label="Menu utama">
      <div className="sidebar-header d-flex align-items-center justify-content-start position-relative">
        <Link to={ROLE_HOME[role]} className="navbar-brand me-5 pt-3">
          <div className="logo-main">
            <img className="img-fluid mb-3 sidebar-logo-img" src={CLINIC.logoLight} alt={CLINIC.name} />
            <img className="mb-3 logo-mini-img" src="/logo-mark-light.svg" alt="" aria-hidden="true" />
          </div>
        </Link>
        <div className="ms-5 wrapper-menu d-none d-xl-block">
          <div className="main-circle" role="button" tabIndex={0} aria-label="Ciutkan menu" onClick={onToggleMini} onKeyDown={(e) => e.key === 'Enter' && onToggleMini()}>
            <i className="ri-more-fill" />
          </div>
        </div>
        <div className="wrapper-menu d-block d-xl-none sidebar-close">
          <div className="main-circle" role="button" tabIndex={0} aria-label="Tutup menu" onClick={onCloseMobile} onKeyDown={(e) => e.key === 'Enter' && onCloseMobile()}>
            <i className="ri-close-line" />
          </div>
        </div>
      </div>
      <div className="sidebar-body pt-0 data-scrollbar">
        <div className="sidebar-list">
          <ul className="navbar-nav iq-main-menu" id="sidebar-menu">
            {items.map((item, i) => {
              if (item.divider) {
                return (
                  <li key={`d${i}`}>
                    <hr className="hr-horizontal" />
                  </li>
                )
              }
              if (item.section) {
                return (
                  <li key={`s${i}`} className="nav-item static-item ms-2">
                    <span className="nav-link static-item disabled text-start">
                      <span className="default-icon">{item.section}</span>
                      <span className="mini-icon">-</span>
                    </span>
                  </li>
                )
              }
              return (
                <li key={item.to} className="nav-item">
                  <Link
                    className={`nav-link ${isActive(item, pathname) ? 'active' : ''}`}
                    to={item.to}
                    title={item.label}
                    onClick={onCloseMobile}
                    aria-current={isActive(item, pathname) ? 'page' : undefined}
                  >
                    <i className={item.icon} />
                    <span className="item-name">{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <div className="sidebar-footer" />
    </aside>
  )
}
