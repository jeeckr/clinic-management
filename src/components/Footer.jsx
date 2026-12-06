import { CLINIC } from '@/config/clinic.js'

const stop = (e) => e.preventDefault()

/** Rounded page footer (copyright + demo notice). */
export default function Footer() {
  return (
    <footer className="footer rounded-pill mb-4 mx-0 mx-md-4 no-print">
      <div className="footer-body">
        <div className="row d-flex flex-grow-1">
          <div className="col-lg-6 col-md-12">
            <ul className="left-panel list-inline mb-0 p-0 d-flex justify-content-center justify-content-lg-start">
              <li className="list-inline-item fw-500">
                <a className="footer-link" href="#" onClick={stop}>Privacy Policy</a>
              </li>
              <li className="list-inline-item fw-500">
                <a className="footer-link footer-spacing" href="#" onClick={stop}>Terms of Use</a>
              </li>
              <li className="list-inline-item text-muted ms-3 d-none d-md-inline">Demo - seluruh data adalah fiktif</li>
            </ul>
          </div>
          <div className="col-lg-6 col-md-12">
            <h6 className="right-panel mb-0 d-flex justify-content-center justify-content-lg-end">
              Copyright {new Date().getFullYear()} <span className="px-1">{CLINIC.name}</span> All Rights Reserved.
            </h6>
          </div>
        </div>
      </div>
    </footer>
  )
}
