import { Button, Form, Modal } from 'react-bootstrap'

/**
 * Modal containing a <form> (create/edit dialogs of the master data pages).
 * Props: show, title, onHide(), onSubmit(event) (preventDefault is done for you), submitText='Simpan', cancelText='Batal',
 *        size ('sm'|'lg'|'xl'), loading, submitVariant='primary', children (the fields), footerExtra.
 */
export default function FormModal({
  show, title, onHide, onSubmit, submitText = 'Simpan', cancelText = 'Batal', size, loading = false,
  submitVariant = 'primary', children, footerExtra = null,
}) {
  const handle = (e) => {
    e.preventDefault()
    onSubmit?.(e)
  }
  return (
    <Modal show={show} onHide={onHide} centered size={size} backdrop="static">
      <Form onSubmit={handle} noValidate>
        <Modal.Header closeButton>
          <Modal.Title as="h5">{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>{children}</Modal.Body>
        <Modal.Footer>
          {footerExtra}
          <Button variant="secondary" onClick={onHide} disabled={loading}>{cancelText}</Button>
          <Button type="submit" variant={submitVariant} disabled={loading}>{submitText}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
