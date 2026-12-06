import { CLINIC } from '@/config/clinic.js'

/** Full-screen page loader (the original "#loading" simple loader). `show=false` fades it out. */
export default function Preloader({ show = true }) {
  return (
    <div id="loading" className={`app-preloader ${show ? '' : 'is-hidden'}`} aria-hidden={!show}>
      <div className="loader simple-loader">
        <div className="loader-body flex-column gap-3">
          <img src={CLINIC.logo} alt={CLINIC.name} width="200" className="img-fluid" />
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Memuat...</span>
          </div>
        </div>
      </div>
    </div>
  )
}
