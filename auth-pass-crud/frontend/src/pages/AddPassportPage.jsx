import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import PassportForm from '../components/PassportForm';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import passportService from '../services/passportService';
import { getErrorMessage } from '../services/api';

const AddPassportPage = () => {
  const { user, isAdmin } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      await passportService.create(payload);
      notify('Passport application submitted successfully!', 'success');
      navigate(isAdmin ? '/admin/applications' : '/passports');
    } catch (error) {
      notify(getErrorMessage(error, 'Failed to submit application'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="New Passport Application"
      subtitle="Fill out all required applicant details accurately."
      actions={
        <Link to={isAdmin ? '/admin/applications' : '/passports'} className="btn btn-outline-secondary">
          <i className="bi bi-arrow-left me-2" />
          Back to Applications
        </Link>
      }
    >
      <div className="card-modern p-4">
        <PassportForm
          initialValues={{
            applicantName: user?.name || '',
            email: user?.email || '',
            phone: user?.phone || ''
          }}
          onSubmit={handleCreate}
          submitting={submitting}
          submitLabel="Submit Application"
        />
      </div>
    </DashboardLayout>
  );
};

export default AddPassportPage;
