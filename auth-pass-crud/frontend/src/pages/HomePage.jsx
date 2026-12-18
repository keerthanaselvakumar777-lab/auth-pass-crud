import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="container py-4 py-md-5">
      <div className="hero-section p-4 p-md-5 mb-5 shadow-sm">
        <div className="row align-items-center g-4">
          <div className="col-lg-8">
            <span className="badge hero-badge rounded-pill px-3 py-2 mb-3">
              <i className="bi bi-shield-lock-fill me-2" />
              Secure Session-Based MERN Portal
            </span>
            <h1 className="display-5 fw-bold mb-3">
              Passport Authentication &amp; Management System
            </h1>
            <p className="lead text-light opacity-75 mb-4">
              Submit, track, and manage passport applications seamlessly with role-based
              access control, Passport.js Local authentication, and real-time administrative review.
            </p>
            <div className="d-flex flex-wrap gap-3">
              {isAuthenticated ? (
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/dashboard'}
                  className="btn btn-warning btn-lg fw-semibold px-4"
                >
                  <i className="bi bi-speedometer2 me-2" />
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-warning btn-lg fw-semibold px-4">
                    <i className="bi bi-person-plus me-2" />
                    Get Started
                  </Link>
                  <Link to="/login" className="btn btn-outline-light btn-lg px-4">
                    <i className="bi bi-box-arrow-in-right me-2" />
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="col-lg-4 d-none d-lg-block text-center">
            <div className="p-4 rounded-4 bg-white bg-opacity-10 border border-light border-opacity-25">
              <i className="bi bi-passport display-1 text-warning" />
              <div className="mt-3 fw-semibold">Digital E-Passport Services</div>
              <div className="small text-light opacity-75">
                Ordinary • Official • Diplomatic • Tatkal
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-4">
          <div className="card-modern p-4 h-100">
            <div className="stat-icon bg-primary-subtle text-primary mb-3">
              <i className="bi bi-key-fill" />
            </div>
            <h3 className="h5 fw-bold">Session Authentication</h3>
            <p className="text-muted mb-0">
              Powered by Passport.js Local Strategy, Express Sessions, and bcrypt password
              hashing to keep applicant accounts secure.
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card-modern p-4 h-100">
            <div className="stat-icon bg-success-subtle text-success mb-3">
              <i className="bi bi-file-earmark-text-fill" />
            </div>
            <h3 className="h5 fw-bold">Full Application CRUD</h3>
            <p className="text-muted mb-0">
              Applicants can submit new passport requests, review personal history, and edit
              or withdraw pending applications anytime.
            </p>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card-modern p-4 h-100">
            <div className="stat-icon bg-warning-subtle text-warning mb-3">
              <i className="bi bi-person-check-fill" />
            </div>
            <h3 className="h5 fw-bold">Admin Review Console</h3>
            <p className="text-muted mb-0">
              Administrators inspect registered users, filter applications by status or name,
              and issue Pending, Approved, or Rejected decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
