import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';
import adminService from '../services/adminService';
import { getErrorMessage } from '../services/api';

const STATUS_OPTIONS = ['All', 'Pending', 'Approved', 'Rejected'];

const AdminApplicationsPage = () => {
  const { notify } = useNotification();

  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = useCallback(
    async (searchTerm = search, statusVal = statusFilter) => {
      setLoading(true);
      try {
        const params = {};
        if (searchTerm.trim()) params.search = searchTerm.trim();
        if (statusVal !== 'All') params.status = statusVal;

        const data = await adminService.getPassports(params);
        setApplications(data.applications || []);
      } catch (error) {
        notify(getErrorMessage(error, 'Failed to load applications'), 'error');
      } finally {
        setLoading(false);
      }
    },
    [notify, search, statusFilter]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplications(search, statusFilter);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, statusFilter, fetchApplications]);

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      const data = await adminService.updateStatus(id, newStatus);
      setApplications((prev) =>
        prev.map((app) => (app._id === id ? data.application : app))
      );
      if (selectedApp?._id === id) {
        setSelectedApp(data.application);
      }
      notify(`Application marked as ${newStatus}.`, 'success');
    } catch (error) {
      notify(getErrorMessage(error, 'Failed to update status'), 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (app) => {
    if (!window.confirm(`Permanently delete application for ${app.applicantName}?`)) {
      return;
    }

    setDeletingId(app._id);
    try {
      await adminService.deletePassport(app._id);
      setApplications((prev) => prev.filter((item) => item._id !== app._id));
      notify('Application deleted successfully.', 'success');
    } catch (error) {
      notify(getErrorMessage(error, 'Failed to delete application'), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Admin Application Management"
      subtitle="Search, filter, approve, reject, edit, or delete passport applications."
      actions={
        <Link to="/admin/dashboard" className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-2" />
          Back to Overview
        </Link>
      }
    >
      <div className="card-modern p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-6">
            <label htmlFor="searchApplicant" className="form-label small fw-semibold text-muted">
              Search by Applicant Name
            </label>
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="bi bi-search" />
              </span>
              <input
                id="searchApplicant"
                type="text"
                className="form-control"
                placeholder="Type applicant name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setSearch('')}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="col-md-4">
            <label htmlFor="statusFilter" className="form-label small fw-semibold text-muted">
              Filter by Status
            </label>
            <select
              id="statusFilter"
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2 text-md-end">
            <span className="text-muted small fw-semibold">
              {applications.length} record{applications.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
      </div>

      <div className="card-modern p-3 p-md-4">
        {loading ? (
          <LoadingSpinner message="Fetching applications..." />
        ) : applications.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-inbox display-4 text-muted" />
            <p className="text-muted mt-3 mb-0">
              No passport applications match your current search or filter.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Account Owner</th>
                  <th>Type</th>
                  <th>Applied Date</th>
                  <th>Current Status</th>
                  <th>Update Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <div className="fw-semibold">{app.applicantName}</div>
                      <div className="small text-muted">{app.email}</div>
                    </td>
                    <td>
                      <div className="small fw-semibold">{app.userId?.name || 'N/A'}</div>
                      <div className="small text-muted">{app.userId?.email || ''}</div>
                    </td>
                    <td>
                      <span className="badge text-bg-light border">{app.passportType}</span>
                    </td>
                    <td>{new Date(app.applicationDate).toLocaleDateString()}</td>
                    <td>
                      <StatusBadge status={app.status} />
                    </td>
                    <td style={{ minWidth: '150px' }}>
                      <select
                        className="form-select form-select-sm"
                        value={app.status}
                        disabled={updatingId === app._id}
                        aria-label={`Change status for ${app.applicantName}`}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-info"
                          title="Inspect Details"
                          onClick={() => setSelectedApp(app)}
                        >
                          <i className="bi bi-eye" />
                        </button>
                        <Link
                          to={`/passports/edit/${app._id}`}
                          className="btn btn-sm btn-outline-primary"
                          title="Edit Details"
                        >
                          <i className="bi bi-pencil" />
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          title="Delete Application"
                          disabled={deletingId === app._id}
                          onClick={() => handleDelete(app)}
                        >
                          {deletingId === app._id ? (
                            <span className="spinner-border spinner-border-sm" />
                          ) : (
                            <i className="bi bi-trash" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedApp && (
        <div className="modal d-block bg-dark bg-opacity-50" tabIndex="-1" role="dialog">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Application Review</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedApp(null)}
                />
              </div>
              <div className="modal-body">
                <dl className="row mb-0 small">
                  <dt className="col-5 text-muted">Applicant Name</dt>
                  <dd className="col-7 fw-semibold">{selectedApp.applicantName}</dd>

                  <dt className="col-5 text-muted">Date of Birth</dt>
                  <dd className="col-7">
                    {new Date(selectedApp.dateOfBirth).toLocaleDateString()}
                  </dd>

                  <dt className="col-5 text-muted">Gender</dt>
                  <dd className="col-7">{selectedApp.gender}</dd>

                  <dt className="col-5 text-muted">Email</dt>
                  <dd className="col-7">{selectedApp.email}</dd>

                  <dt className="col-5 text-muted">Phone</dt>
                  <dd className="col-7">{selectedApp.phone}</dd>

                  <dt className="col-5 text-muted">Address</dt>
                  <dd className="col-7">{selectedApp.address}</dd>

                  <dt className="col-5 text-muted">Passport Type</dt>
                  <dd className="col-7">{selectedApp.passportType}</dd>

                  <dt className="col-5 text-muted">Application Date</dt>
                  <dd className="col-7">
                    {new Date(selectedApp.applicationDate).toLocaleDateString()}
                  </dd>

                  <dt className="col-5 text-muted">Status</dt>
                  <dd className="col-7">
                    <StatusBadge status={selectedApp.status} />
                  </dd>
                </dl>
              </div>
              <div className="modal-footer justify-content-between">
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-success btn-sm"
                    disabled={updatingId === selectedApp._id}
                    onClick={() => handleStatusChange(selectedApp._id, 'Approved')}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={updatingId === selectedApp._id}
                    onClick={() => handleStatusChange(selectedApp._id, 'Rejected')}
                  >
                    Reject
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedApp(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminApplicationsPage;
