/**
 * White rounded card with a title bar. Props: title, subtitle, action (node shown at the right, e.g. a button),
 * className, bodyClassName, children.
 */
export default function PageCard({ title, subtitle, action, className = '', bodyClassName = '', children }) {
  return (
    <div className={`card ${className}`}>
      {(title || action) && (
        <div className="card-header d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <div>
            <h4 className="card-title mb-0">{title}</h4>
            {subtitle && <small className="text-muted">{subtitle}</small>}
          </div>
          {action && <div className="d-flex gap-2 align-items-center">{action}</div>}
        </div>
      )}
      <div className={`card-body ${bodyClassName}`}>{children}</div>
    </div>
  )
}
