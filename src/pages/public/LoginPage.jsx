import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { CLINIC } from '@/config/clinic.js'
import useAuth from '@/hooks/useAuth.js'
import { actions } from '@/store/clinicStore.js'
import { DEMO_ACCOUNTS, DEMO_PASSWORD, ROLE_HOME } from '@/store/constants.js'
import { notify } from '@/components/Toast.jsx'

const SLIDES = [
  { title: 'Manajemen Pasien yang Efisien', text: 'Mengoptimalkan alur kerja klinik Anda dengan sistem manajemen pasien yang komprehensif, membuat administrasi kesehatan menjadi lebih mudah.' },
  { title: 'Rekam Medis yang Aman', text: 'Jaga keamanan data pasien dengan standar perlindungan data medis tertinggi, tetap mudah diakses kapan saja.' },
  { title: 'Alur Pelayanan yang Terhubung', text: 'Dari pendaftaran, pemeriksaan perawat, diagnosa dokter hingga penyerahan obat oleh apoteker dalam satu sistem.' },
]

const ROLE_ICON = { admin: 'ri-shield-user-line', staff: 'ri-user-settings-line', nurse: 'ri-nurse-line', doctor: 'ri-stethoscope-line', pharmacy: 'ri-medicine-bottle-line' }

/** Unified login: the role is detected from the account. Left carousel panel, right form + "Akun demo" quick buttons. */
export default function LoginPage() {
  const user = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [slide, setSlide] = useState(0)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [show, setShow] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />

  const submit = (e) => {
    e.preventDefault()
    const res = actions.login(email, password)
    if (!res.ok) {
      setError(res.message)
      return
    }
    notify.success('Selamat datang kembali!')
    const from = location.state?.from
    navigate(from && from.startsWith(`/${ROLE_HOME[res.data.role].split('/')[1]}`) ? from : ROLE_HOME[res.data.role], { replace: true })
  }

  const fillDemo = (acc) => {
    setEmail(acc.email)
    setPassword(DEMO_PASSWORD)
    setError('')
  }

  return (
    <div className="content-bg">
      <main>
        <section className="sign-in-page custom-auth-height d-md-flex align-items-center">
          <div className="container sign-in-page-bg mt-5 mb-md-5 mb-0 p-0">
            <div className="row">
              <div className="col-md-6 text-center z-2">
                <div className="sign-in-detail text-white">
                  <span className="sign-in-logo mb-4 d-inline-block">
                    <img src={CLINIC.logoLight} className="img-fluid" alt={CLINIC.name} style={{ maxWidth: 240 }} />
                  </span>
                  <div className="carousel slide">
                    <div className="carousel-indicators">
                      {SLIDES.map((s, i) => (
                        <button key={s.title} type="button" className={i === slide ? 'active' : ''} aria-label={`Slide ${i + 1}`} onClick={() => setSlide(i)} />
                      ))}
                    </div>
                    <div className="carousel-inner">
                      {SLIDES.map((s, i) => (
                        <div key={s.title} className={`carousel-item ${i === slide ? 'active' : ''}`}>
                          <img src="/assets/img/illustration-medical-1.png" className="d-block w-100" alt="Ilustrasi pelayanan medis" />
                          <h4 className="mb-1 mt-3 text-white">{s.title}</h4>
                          <p className="pb-5">{s.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-6 position-relative z-2">
                <div className="sign-in-from login-card d-flex flex-column justify-content-center">
                  <h1 className="mb-0">Sign In</h1>
                  <p className="text-muted mb-0">{CLINIC.name} - {CLINIC.company}</p>
                  <form className="mt-4" onSubmit={submit} noValidate>
                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input id="email" name="email" type="email" className="form-control" placeholder="Enter email" required autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setError('') }} />
                    </div>
                    <div className="form-group">
                      <label htmlFor="password">Password</label>
                      <div className="input-group">
                        <input id="password" name="password" type={show ? 'text' : 'password'} className="form-control" placeholder="Password" required autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setError('') }} />
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setShow((v) => !v)} aria-label="Tampilkan password">
                          <i className={show ? 'ri-eye-off-line' : 'ri-eye-line'} />
                        </button>
                      </div>
                    </div>
                    {error && <div className="alert alert-danger py-2 mt-3 mb-0" role="alert">{error}</div>}
                    <div className="d-flex w-100 justify-content-end align-items-center mt-3">
                      <button type="submit" className="btn btn-primary-subtle float-end">Sign In</button>
                    </div>
                  </form>

                  <div className="demo-accounts mt-4">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <i className="ri-flask-line text-primary" />
                      <strong>Akun demo</strong>
                      <small className="text-muted">klik untuk mengisi form (password: {DEMO_PASSWORD})</small>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {DEMO_ACCOUNTS.map((acc) => (
                        <button key={acc.role} type="button" className="btn btn-sm btn-outline-primary" onClick={() => fillDemo(acc)} data-role={acc.role}>
                          <i className={`${ROLE_ICON[acc.role]} me-1`} />
                          {acc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
