import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';
import adminService from '../services/adminService';
import { getErrorMessage } from '../services/api';

const AdminDashboardPage = () => {
  const { notify } = useNotification();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0
  });
  const [users, setUsers] = useState([]);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        const [passportsRes, usersRes] = await Promise.all([
          adminService.getPassports(),
          adminService.getUsers()
        ]);
        setStats(
          passportsRes.stats || {
            totalUsers: 0,
            totalApplications: 0,
            pendingApplications: 0,
            approvedApplications: 0,
            rejectedApplications: 0
          }
        );
        setRecentApps((passportsRes.applications || []).slice(0, 5));
        setUsers(usersRes.users || []);
      } catch (error) {
        notify(getErrorMessage(error, 'Failed to load admin dashboard'), 'error');
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, [notify]);

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="System-wide passport metrics, registered users, and application overview."
      actions={
        <Link to="/admin/applications" className="btn btn-navy">
          <i className="bi bi-sliders me-2" />
          Manage Applications
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner message="Loading admin analytics..." />
      ) : (
        <>
          <div className="row g-3 g-md-4 mb-4">
            <div className="col-sm-6 col-xl">
              <StatCard
                title="Registered Users"
                value={stats.totalUsers}
                icon="bi-people-fill"
                colorClass="bg-info-subtle text-info"
              />
            </div>
            <div className="col-sm-6 col-xl">
              <StatCard
                title="Total Applications"
                value={stats.totalApplications}
                icon="bi-folder-fill"
                colorClass="bg-primary-subtle text-primary"
              />
            </div>
            <div className="col-sm-6 col-xl">
              <StatCard
                title="Pending"
                value={stats.pendingApplications}
                icon="bi-hourglass-split"
                colorClass="bg-warning-subtle text-warning"
              />
            </div>
            <div className="col-sm-6 col-xl">
              <StatCard
                title="Approved"
                value={stats.approvedApplications}
                icon="bi-check-circle-fill"
                colorClass="bg-success-subtle text-success"
              />
            </div>
            <div className="col-sm-6 col-xl">
              <StatCard
                title="Rejected"
                value={stats.rejectedApplications}
                icon="bi-x-circle-fill"
                colorClass="bg-danger-subtle text-danger"
              />
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-6">
              <div className="card-modern p-4 h-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="h5 fw-bold mb-0">Recent Applications</h2>
                  <Link to="/admin/applications" className="btn btn-sm btn-outline-primary">
                    View All
                  </Link>
                </div>

                {recentApps.length === 0 ? (
                  <p className="text-muted mb-0">No passport applications submitted yet.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Applicant</th>
                          <th>Type</th>
                          <th>Submitted By</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentApps.map((app) => (
                          <tr key={app._id}>
                            <td className="fw-semibold">{app.applicantName}</td>
                            <td>{app.passportType}</td>
                            <td className="small text-muted">
                              {app.userId?.name || 'Unknown'}
                            </td>
                            <td>
                              <StatusBadge status={app.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card-modern p-4 h-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="h5 fw-bold mb-0">Registered Users ({users.length})</h2>
                </div>

                {users.length === 0 ? (
                  <p className="text-muted mb-0">No registered users found.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th className="text-end">Apps</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u._id}>
                            <td>
                              <div className="fw-semibold">{u.name}</div>
                              <div className="small text-muted">{u.phone}</div>
                            </td>
                            <td className="small">{u.email}</td>
                            <td>
                              <span
                                className={`badge text-uppercase ${
                                  u.role === 'admin' ? 'text-bg-warning' : 'text-bg-light border'
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="text-end fw-semibold">{u.totalApplications ?? 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboardPage;
