import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import authService from '../services/authService';
import { getErrorMessage } from '../services/api';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { notify } = useNotification();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || ''
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(formData.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const data = await authService.updateProfile({
        name: formData.name.trim(),
        phone: formData.phone.trim()
      });
      updateUser(data.user);
      notify('Profile updated successfully!', 'success');
    } catch (error) {
      notify(getErrorMessage(error, 'Failed to update profile'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="User Profile"
      subtitle="View your account details and keep your contact information up to date."
    >
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card-modern p-4 h-100">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="stat-icon bg-primary-subtle text-primary">
                <i className="bi bi-person-circle" />
              </div>
              <div>
                <h2 className="h5 fw-bold mb-0">{user?.name}</h2>
                <span className="badge text-bg-warning text-uppercase">{user?.role}</span>
              </div>
            </div>

            <dl className="row mb-0 small">
              <dt className="col-5 text-muted mb-2">Email Address</dt>
              <dd className="col-7 fw-semibold mb-2">{user?.email}</dd>

              <dt className="col-5 text-muted mb-2">Phone Number</dt>
              <dd className="col-7 fw-semibold mb-2">{user?.phone}</dd>

              <dt className="col-5 text-muted mb-2">Account Role</dt>
              <dd className="col-7 text-capitalize mb-2">{user?.role}</dd>

              <dt className="col-5 text-muted">Created On</dt>
              <dd className="col-7">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
              </dd>
            </dl>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card-modern p-4 h-100">
            <h2 className="h5 fw-bold mb-3">Update Contact Information</h2>
            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="profileName" className="form-label fw-semibold">
                  Full Name
                </label>
                <input
                  id="profileName"
                  type="text"
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>

              <div className="mb-3">
                <label htmlFor="profileEmail" className="form-label fw-semibold">
                  Email Address
                </label>
                <input
                  id="profileEmail"
                  type="email"
                  className="form-control bg-light"
                  value={user?.email || ''}
                  disabled
                  readOnly
                />
              </div>

              <div className="mb-4">
                <label htmlFor="profilePhone" className="form-label fw-semibold">
                  Phone Number
                </label>
                <input
                  id="profilePhone"
                  type="tel"
                  className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                />
                {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
              </div>

              <button type="submit" className="btn btn-navy" disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
