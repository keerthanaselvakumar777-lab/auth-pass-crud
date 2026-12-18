const StatCard = ({ title, value, icon, colorClass = 'bg-primary-subtle text-primary', subtitle }) => (
  <div className="stat-card p-3 p-md-4 h-100">
    <div className="d-flex align-items-center justify-content-between">
      <div>
        <div className="text-muted small fw-semibold text-uppercase">{title}</div>
        <div className="fs-2 fw-bold mt-1 text-dark">{value}</div>
        {subtitle && <div className="small text-muted mt-1">{subtitle}</div>}
      </div>
      <div className={`stat-icon ${colorClass}`}>
        <i className={`bi ${icon}`} />
      </div>
    </div>
  </div>
);

export default StatCard;
