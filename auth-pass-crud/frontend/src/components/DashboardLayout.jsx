import Sidebar from './Sidebar';

const DashboardLayout = ({ title, subtitle, actions, children }) => (
  <div className="dashboard-shell">
    <Sidebar />
    <main className="flex-grow-1 p-3 p-md-4">
      <div className="container-fluid px-0">
        {(title || actions) && (
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mb-4">
            <div>
              {title && <h1 className="h3 fw-bold mb-1 text-dark">{title}</h1>}
              {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
            </div>
            {actions && <div className="d-flex gap-2">{actions}</div>}
          </div>
        )}
        {children}
      </div>
    </main>
  </div>
);

export default DashboardLayout;
