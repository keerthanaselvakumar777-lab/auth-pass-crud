const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5">
    <div className="spinner-border text-primary mb-2" role="status" aria-hidden="true" />
    <span className="text-muted small">{message}</span>
  </div>
);

export default LoadingSpinner;
