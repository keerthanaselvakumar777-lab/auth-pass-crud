import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import PassportForm from '../components/PassportForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import passportService from '../services/passportService';
import { getErrorMessage } from '../services/api';

const EditPassportPage = () => {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const data = await passportService.getById(id);
        setApplication(data.application);
      } catch (error) {
        notify(getErrorMessage(error, 'Failed to load application'), 'error');
        navigate(isAdmin ? '/admin/applications' : '/passports');
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id, isAdmin, navigate, notify]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    try {
      await passportService.update(id, payload);
      notify('Passport application updated successfully!', 'success');
      navigate(isAdmin ? '/admin/applications' : '/passports');
    } catch (error) {
      notify(getErrorMessage(error, 'Failed to update application'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const backPath = isAdmin ? '/admin/applications' : '/passports';
  const lockedForUser = application && !isAdmin && application.status !== 'Pending';

  return (
    <DashboardLayout
      title="Edit Passport Application"
      subtitle="Update applicant information before final review."
      actions={
        <Link to={backPath} className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-2" />
          Back to Applications
        </Link>
      }
    >
      <div className="card-modern p-4">
        {loading ? (
          <LoadingSpinner message="Loading application..." />
        ) : lockedForUser ? (
          <div className="alert alert-warning mb-0">
            <i className="bi bi-lock-fill me-2" />
            This application is already <strong>{application.status}</strong> and can no longer be
            edited by the applicant.
          </div>
        ) : (
          <PassportForm
            initialValues={application}
            onSubmit={handleUpdate}
            submitting={submitting}
            submitLabel="Update Application"
            isEdit
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default EditPassportPage;
