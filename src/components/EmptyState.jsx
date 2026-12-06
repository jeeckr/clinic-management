/** Placeholder for empty lists. Props: title='Data tidak ditemukan', description, icon='ri-inbox-line', action (node). */
export default function EmptyState({ title = 'Data tidak ditemukan', description, icon = 'ri-inbox-line', action }) {
  return (
    <div className="text-center text-muted py-5 empty-state">
      <i className={icon} style={{ fontSize: 48 }} />
      <h6 className="mt-2 mb-1">{title}</h6>
      {description && <p className="mb-2 small">{description}</p>}
      {action}
    </div>
  )
}
