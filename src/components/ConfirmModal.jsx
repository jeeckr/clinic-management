import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { Button, Modal } from 'react-bootstrap'

/**
 * Controlled confirmation dialog (replacement for sweetalert).
 * Props: show, title='Konfirmasi', message | children, confirmText='Ya, Hapus', cancelText='Batal',
 *        variant='danger', loading, onConfirm(), onCancel().
 */
export default function ConfirmModal({
  show, title = 'Konfirmasi', message, children, confirmText = 'Ya, Hapus', cancelText = 'Batal',
  variant = 'danger', loading = false, onConfirm, onCancel,
}) {
  return (
    <Modal show={show} onHide={onCancel} centered backdrop="static">
      <Modal.Header closeButton>
        <Modal.Title as="h5">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{children ?? message}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancel} disabled={loading}>{cancelText}</Button>
        <Button variant={variant} onClick={onConfirm} disabled={loading}>{confirmText}</Button>
      </Modal.Footer>
    </Modal>
  )
}

const ConfirmContext = createContext(() => Promise.resolve(false))

/**
 * Promise-based confirm. Wrap the app in <ConfirmProvider>, then:
 *   const confirm = useConfirm()
 *   if (await confirm({ message: 'Hapus data ini?' })) { ... }
 * Options: { title, message, confirmText, cancelText, variant }.
 */
export const useConfirm = () => useContext(ConfirmContext)

export function ConfirmProvider({ children }) {
  const [opts, setOpts] = useState(null)
  const resolver = useRef(null)

  const confirm = useCallback((options = {}) => new Promise((resolve) => {
    resolver.current = resolve
    setOpts(options)
  }), [])

  const close = (result) => {
    resolver.current?.(result)
    resolver.current = null
    setOpts(null)
  }

  const value = useMemo(() => confirm, [confirm])

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <ConfirmModal
        show={Boolean(opts)}
        title={opts?.title}
        message={opts?.message ?? 'Apakah Anda yakin ingin menghapus data ini?'}
        confirmText={opts?.confirmText}
        cancelText={opts?.cancelText}
        variant={opts?.variant}
        onConfirm={() => close(true)}
        onCancel={() => close(false)}
      />
    </ConfirmContext.Provider>
  )
}
