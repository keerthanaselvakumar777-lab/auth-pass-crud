import { useEffect, useState } from 'react';

const PASSPORT_TYPES = ['Ordinary', 'Official', 'Diplomatic', 'Tatkal'];
const GENDERS = ['Male', 'Female', 'Other'];

const formatDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

const PassportForm = ({
  initialValues = {},
  onSubmit,
  submitting = false,
  submitLabel = 'Submit Application',
  isEdit = false
}) => {
  const [formData, setFormData] = useState({
    applicantName: '',
    dateOfBirth: '',
    gender: 'Male',
    email: '',
    phone: '',
    address: '',
    passportType: 'Ordinary',
    applicationDate: formatDateInput(new Date()),
    status: 'Pending'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      applicantName: initialValues.applicantName ?? prev.applicantName,
      dateOfBirth: initialValues.dateOfBirth ? formatDateInput(initialValues.dateOfBirth) : prev.dateOfBirth,
      gender: initialValues.gender ?? prev.gender,
      email: initialValues.email ?? prev.email,
      phone: initialValues.phone ?? prev.phone,
      address: initialValues.address ?? prev.address,
      passportType: initialValues.passportType ?? prev.passportType,
      applicationDate: initialValues.applicationDate
        ? formatDateInput(initialValues.applicationDate)
        : prev.applicationDate,
      status: initialValues.status ?? prev.status
    }));
  }, [initialValues]);

  const validate = () => {
    const nextErrors = {};

    if (!formData.applicantName.trim() || formData.applicantName.trim().length < 2) {
      nextErrors.applicantName = 'Applicant name must be at least 2 characters.';
    }

    if (!formData.dateOfBirth) {
      nextErrors.dateOfBirth = 'Date of birth is required.';
    } else if (new Date(formData.dateOfBirth) > new Date()) {
      nextErrors.dateOfBirth = 'Date of birth cannot be in the future.';
    }

    if (!GENDERS.includes(formData.gender)) {
      nextErrors.gender = 'Please select a valid gender.';
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(formData.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number (7-20 digits).';
    }

    if (!formData.address.trim() || formData.address.trim().length < 5) {
      nextErrors.address = 'Address must be at least 5 characters.';
    }

    if (!PASSPORT_TYPES.includes(formData.passportType)) {
      nextErrors.passportType = 'Please select a valid passport type.';
    }

    if (!formData.applicationDate) {
      nextErrors.applicationDate = 'Application date is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      applicantName: formData.applicantName.trim(),
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      passportType: formData.passportType,
      applicationDate: formData.applicationDate
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="applicantName" className="form-label fw-semibold">
            Applicant Name *
          </label>
          <input
            id="applicantName"
            name="applicantName"
            type="text"
            className={`form-control ${errors.applicantName ? 'is-invalid' : ''}`}
            value={formData.applicantName}
            onChange={handleChange}
            placeholder="Full legal name"
          />
          {errors.applicantName && <div className="invalid-feedback">{errors.applicantName}</div>}
        </div>

        <div className="col-md-3">
          <label htmlFor="dateOfBirth" className="form-label fw-semibold">
            Date of Birth *
          </label>
          <input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            className={`form-control ${errors.dateOfBirth ? 'is-invalid' : ''}`}
            value={formData.dateOfBirth}
            onChange={handleChange}
          />
          {errors.dateOfBirth && <div className="invalid-feedback">{errors.dateOfBirth}</div>}
        </div>

        <div className="col-md-3">
          <label htmlFor="gender" className="form-label fw-semibold">
            Gender *
          </label>
          <select
            id="gender"
            name="gender"
            className={`form-select ${errors.gender ? 'is-invalid' : ''}`}
            value={formData.gender}
            onChange={handleChange}
          >
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          {errors.gender && <div className="invalid-feedback">{errors.gender}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="email" className="form-label fw-semibold">
            Email *
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            value={formData.email}
            onChange={handleChange}
            placeholder="applicant@example.com"
          />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>

        <div className="col-md-6">
          <label htmlFor="phone" className="form-label fw-semibold">
            Phone Number *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
            value={formData.phone}
            onChange={handleChange}
            placeholder="+1-555-0199"
          />
          {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="address" className="form-label fw-semibold">
            Residential Address *
          </label>
          <textarea
            id="address"
            name="address"
            rows="3"
            className={`form-control ${errors.address ? 'is-invalid' : ''}`}
            value={formData.address}
            onChange={handleChange}
            placeholder="Street address, city, state, postal code"
          />
          {errors.address && <div className="invalid-feedback">{errors.address}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="passportType" className="form-label fw-semibold">
            Passport Type *
          </label>
          <select
            id="passportType"
            name="passportType"
            className={`form-select ${errors.passportType ? 'is-invalid' : ''}`}
            value={formData.passportType}
            onChange={handleChange}
          >
            {PASSPORT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.passportType && <div className="invalid-feedback">{errors.passportType}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="applicationDate" className="form-label fw-semibold">
            Application Date *
          </label>
          <input
            id="applicationDate"
            name="applicationDate"
            type="date"
            className={`form-control ${errors.applicationDate ? 'is-invalid' : ''}`}
            value={formData.applicationDate}
            onChange={handleChange}
          />
          {errors.applicationDate && <div className="invalid-feedback">{errors.applicationDate}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="statusDisplay" className="form-label fw-semibold">
            Application Status
          </label>
          <input
            id="statusDisplay"
            type="text"
            className="form-control bg-light"
            value={formData.status}
            readOnly
            disabled
          />
          <div className="form-text">
            {isEdit
              ? 'Only administrators can change approval status.'
              : 'New applications start in Pending status.'}
          </div>
        </div>
      </div>

      <div className="mt-4 d-flex gap-2">
        <button type="submit" className="btn btn-navy px-4" disabled={submitting}>
          {submitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
              Saving...
            </>
          ) : (
            <>
              <i className="bi bi-check2-circle me-2" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default PassportForm;
