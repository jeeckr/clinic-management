import { Link } from 'react-router-dom'

/**
 * Dashboard counter card. Props: title, value, icon (remixicon class e.g. 'ri-user-line'), color ('primary'|'info'|'danger'|'warning'|'success'),
 * image (optional illustration url shown at the right instead of the icon), subtitle, to (makes the card a link).
 */
export default function StatCard({ title, value, icon = 'ri-bar-chart-line', color = 'primary', image, subtitle, to }) {
  const body = (
    <div className="card-body d-flex align-items-center justify-content-between gap-3">
      <div>
        <p className="mb-1 text-muted">{title}</p>
        <h2 className="counter mb-0">{value}</h2>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
      {image ? (
        <img src={image} alt="" style={{ height: 64, width: 64, objectFit: 'contain' }} />
      ) : (
        <div className={`stat-icon bg-${color}-subtle text-${color}`}>
          <i className={icon} />
        </div>
      )}
    </div>
  )
  return (
    <div className="card stat-card h-100">
      {to ? <Link to={to} className="text-decoration-none text-reset">{body}</Link> : body}
    </div>
  )
}
