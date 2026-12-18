import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { getErrorMessage } from '../services/api';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      notify('You have been logged out.', 'info');
      navigate('/login');
    } catch (error) {
      notify(getErrorMessage(error, 'Logout failed'), 'error');
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-passport sticky-top">
      <div className="container-fluid px-3 px-lg-4">
        <Link className="navbar-brand d-flex align-items-center gap-2 fw-semibold" to="/">
          <span className="brand-crest">
            <i className="bi bi-passport-fill" />
          </span>
          <span>Passport Portal</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>
            {isAuthenticated && !isAdmin && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/dashboard">
                    Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/passports/new">
                    Apply
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/passports">
                    My Applications
                  </Link>
                </li>
              </>
            )}
            {isAuthenticated && isAdmin && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin/dashboard">
                    Admin Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin/applications">
                    Manage Applications
                  </Link>
                </li>
              </>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="btn btn-sm btn-outline-light d-flex align-items-center gap-2"
                >
                  <i className="bi bi-person-circle" />
                  <span>{user.name}</span>
                  <span className="badge text-bg-warning text-uppercase">{user.role}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-sm btn-light text-dark fw-semibold"
                >
                  <i className="bi bi-box-arrow-right me-1" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-sm btn-outline-light">
                  Login
                </Link>
                <Link to="/register" className="btn btn-sm btn-warning fw-semibold">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
