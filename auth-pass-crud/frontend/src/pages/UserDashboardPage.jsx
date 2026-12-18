import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import passportService from '../services/passportService';
import { getErrorMessage } from '../services/api';

const UserDashboardPage = () => {
  const { user } = useAuth();
  const { notify } = useNotification();

  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await passportService.getAllMine();
        setApplications(data.applications || []);
        setStats(data.stats || { total: 0, pending: 0, approved: 0, rejected: 0 });
      } catch (error) {
        notify(getErrorMessage(error, 'Failed to load dashboard data'), 'error');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [notify]);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Applicant'}`}
      subtitle="Track your passport applications, status updates, and profile details."
      actions={
        <Link to="/passports/new" className="btn btn-navy">
          <i className="bi bi-plus-circle me-2" />
          New Application
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner message="Loading dashboard..." />
      ) : (
        <>
          <div className="row g-3 g-md-4 mb-4">
            <div className="col-sm-6 col-xl-3">
              <StatCard
                title="Total Applications"
                value={stats.total}
                icon="bi-files"
                colorClass="bg-primary-subtle text-primary"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <StatCard
                title="Pending"
                value={stats.pending}
                icon="bi-hourglass-split"
                colorClass="bg-warning-subtle text-warning"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <StatCard
                title="Approved"
                value={stats.approved}
                icon="bi-check-circle-fill"
                colorClass="bg-success-subtle text-success"
              />
            </div>
            <div className="col-sm-6 col-xl-3">
              <StatCard
                title="Rejected"
                value={stats.rejected}
                icon="bi-x-circle-fill"
                colorClass="bg-danger-subtle text-danger"
              />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-8">
              <div className="card-modern p-4 h-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="h5 fw-bold mb-0">Recent Applications</h2>
                  <Link to="/passports" className="btn btn-sm btn-outline-primary">
                    View All
                  </Link>
                </div>

                {applications.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="bi bi-folder-x display-5 text-muted" />
                    <p className="text-muted mt-2 mb-3">
                      You have not submitted any passport applications yet.
                    </p>
                    <Link to="/passports/new" className="btn btn-sm btn-navy">
                      Submit First Application
                    </Link>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Applicant</th>
                          <th>Type</th>
                          <th>Applied On</th>
                          <th>Status</th>
                          <th className="text-end">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {applications.slice(0, 5).map((app) => (
                          <tr key={app._id}>
                            <td className="fw-semibold">{app.applicantName}</td>
                            <td>{app.passportType}</td>
                            <td>{new Date(app.applicationDate).toLocaleDateString()}</td>
                            <td>
                              <StatusBadge status={app.status} />
                            </td>
                            <td className="text-end">
                              {app.status === 'Pending' ? (
                                <Link
                                  to={`/passports/edit/${app._id}`}
                                  className="btn btn-sm btn-outline-secondary"
                                >
                                  Edit
                                </Link>
                              ) : (
                                <span className="small text-muted">Locked</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card-modern p-4 h-100">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <div className="stat-icon bg-info-subtle text-info">
                    <i className="bi bi-person-badge-fill" />
                  </div>
                  <div>
                    <h2 className="h5 fw-bold mb-0">Profile Section</h2>
                    <span className="badge text-bg-secondary text-uppercase">{user?.role}</span>
                  </div>
                </div>

                <ul className="list-group list-group-flush mb-3">
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span className="text-muted small">Full Name</span>
                    <span className="fw-semibold small">{user?.name}</span>
                  </li>
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span className="text-muted small">Email</span>
                    <span className="fw-semibold small">{user?.email}</span>
                  </li>
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span className="text-muted small">Phone</span>
                    <span className="fw-semibold small">{user?.phone}</span>
                  </li>
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span className="text-muted small">Member Since</span>
                    <span className="fw-semibold small">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                    </span>
                  </li>
                </ul>

                <Link to="/profile" className="btn btn-outline-primary w-100">
                  <i className="bi bi-pencil-square me-2" />
                  Manage Profile
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

export default UserDashboardPage;
