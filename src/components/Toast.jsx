import { useSyncExternalStore } from 'react'
import { Toast, ToastContainer } from 'react-bootstrap'

// Replacement for toastr/sweetalert notifications.
//   notify.success('Data Berhasil Disimpan!')   notify.error('...')   notify.warning('...')   notify.info('...')
//   notifyResult(res, 'Data Berhasil Disimpan!') -> success toast when res.ok, otherwise error toast with res.message
// <ToastHost /> is mounted once in App.jsx.
let toasts = []
let seq = 0
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const snapshot = () => toasts

const dismiss = (id) => {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

const push = (variant, message, title) => {
  const id = ++seq
  toasts = [...toasts, { id, variant, message, title }]
  emit()
  setTimeout(() => dismiss(id), 4000)
}

const TITLES = { success: 'Berhasil', danger: 'Gagal', warning: 'Perhatian', info: 'Info' }
const ICONS = { success: 'ri-checkbox-circle-fill', danger: 'ri-error-warning-fill', warning: 'ri-alert-fill', info: 'ri-information-fill' }

export const notify = {
  success: (message, title) => push('success', message, title),
  error: (message, title) => push('danger', message, title),
  warning: (message, title) => push('warning', message, title),
  info: (message, title) => push('info', message, title),
}

/** Toast for an action result { ok, message }. Returns res.ok so you can chain: if (notifyResult(res, 'Tersimpan')) navigate(...). */
export const notifyResult = (res, successMessage = 'Data Berhasil Disimpan!') => {
  if (res.ok) notify.success(successMessage)
  else notify.error(res.message || 'Terjadi kesalahan.')
  return res.ok
}

/** Renders the active toasts (top right). Mount once. */
export function ToastHost() {
  const list = useSyncExternalStore(subscribe, snapshot)
  return (
    <ToastContainer position="top-end" className="p-3 app-toasts no-print" style={{ zIndex: 2000 }}>
      {list.map((t) => (
        <Toast key={t.id} bg={t.variant} onClose={() => dismiss(t.id)} show autohide={false}>
          <Toast.Header closeButton>
            <i className={`${ICONS[t.variant]} text-${t.variant} me-2`} />
            <strong className="me-auto">{t.title || TITLES[t.variant]}</strong>
          </Toast.Header>
          <Toast.Body className={t.variant === 'warning' || t.variant === 'info' ? '' : 'text-white'}>{t.message}</Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  )
}
