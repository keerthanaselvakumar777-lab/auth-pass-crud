import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, isAdmin } = useAuth();

  const userLinks = [
    { to: '/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
    { to: '/passports/new', icon: 'bi-file-earmark-plus', label: 'Add Application' },
    { to: '/passports', icon: 'bi-folder2-open', label: 'My Applications' },
    { to: '/profile', icon: 'bi-person-badge', label: 'User Profile' }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: 'bi-shield-check', label: 'Admin Dashboard' },
    { to: '/admin/applications', icon: 'bi-table', label: 'Manage Applications' },
    { to: '/passports/new', icon: 'bi-plus-square', label: 'New Application' },
    { to: '/profile', icon: 'bi-person-badge', label: 'My Profile' }
  ];

  const links = isAdmin ? adminLinks : userLinks;

  return (
    <aside className="sidebar-panel">
      <div className="mb-3 px-2 d-none d-lg-block">
        <div className="small text-uppercase text-muted fw-bold">
          {isAdmin ? 'Admin Console' : 'Applicant Portal'}
        </div>
        <div className="fw-semibold text-dark text-truncate">{user?.name}</div>
        <div className="small text-muted text-truncate">{user?.email}</div>
      </div>

      <nav className="sidebar-nav-list" aria-label="Sidebar Navigation">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <i className={`bi ${item.icon}`} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
