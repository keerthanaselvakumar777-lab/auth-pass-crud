import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotification } from '../context/NotificationContext';
import passportService from '../services/passportService';
import { getErrorMessage } from '../services/api';

const ViewPassportsPage = () => {
  const { notify } = useNotification();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await passportService.getAllMine();
      setApplications(data.applications || []);
    } catch (error) {
      notify(getErrorMessage(error, 'Failed to fetch applications'), 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleDelete = async (app) => {
    if (!window.confirm(`Delete passport application for ${app.applicantName}?`)) {
      return;
    }

    setDeletingId(app._id);
    try {
      await passportService.remove(app._id);
      notify('Application deleted successfully.', 'success');
      setApplications((prev) => prev.filter((item) => item._id !== app._id));
    } catch (error) {
      notify(getErrorMessage(error, 'Failed to delete application'), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardLayout
      title="My Passport Applications"
      subtitle="View, edit, or withdraw your submitted passport applications."
      actions={
        <Link to="/passports/new" className="btn btn-navy">
          <i className="bi bi-plus-circle me-2" />
          Add Application
        </Link>
      }
    >
      <div className="card-modern p-3 p-md-4">
        {loading ? (
          <LoadingSpinner message="Loading your applications..." />
        ) : applications.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-journal-x display-4 text-muted" />
            <h2 className="h5 mt-3">No Applications Found</h2>
            <p className="text-muted mb-3">
              Submit your first passport application to get started.
            </p>
            <Link to="/passports/new" className="btn btn-navy">
              Create Application
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Applicant Name</th>
                  <th>DOB</th>
                  <th>Gender</th>
                  <th>Passport Type</th>
                  <th>Application Date</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => {
                  const isPending = app.status === 'Pending';
                  return (
                    <tr key={app._id}>
                      <td>
                        <div className="fw-semibold">{app.applicantName}</div>
                        <div className="small text-muted">{app.email}</div>
                      </td>
                      <td>{new Date(app.dateOfBirth).toLocaleDateString()}</td>
                      <td>{app.gender}</td>
                      <td>
                        <span className="badge text-bg-light border">{app.passportType}</span>
                      </td>
                      <td>{new Date(app.applicationDate).toLocaleDateString()}</td>
                      <td>
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-info"
                            onClick={() => setSelectedApp(app)}
                            title="View Details"
                          >
                            <i className="bi bi-eye" />
                          </button>

                          {isPending ? (
                            <Link
                              to={`/passports/edit/${app._id}`}
                              className="btn btn-sm btn-outline-primary"
                              title="Edit Application"
                            >
                              <i className="bi bi-pencil" />
                            </Link>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              disabled
                              title="Only Pending applications can be edited"
                            >
                              <i className="bi bi-pencil" />
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            disabled={!isPending || deletingId === app._id}
                            onClick={() => handleDelete(app)}
                            title={
                              isPending
                                ? 'Delete Application'
                                : 'Only Pending applications can be deleted'
                            }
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
                  );
                })}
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
                <h5 className="modal-title fw-bold">Application Details</h5>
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
              <div className="modal-footer">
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

export default ViewPassportsPage;
