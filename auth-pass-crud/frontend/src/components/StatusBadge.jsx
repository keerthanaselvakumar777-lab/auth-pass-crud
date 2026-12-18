const StatusBadge = ({ status }) => {
  const config = {
    Pending: { className: 'status-pending', icon: 'bi-hourglass-split' },
    Approved: { className: 'status-approved', icon: 'bi-check-circle-fill' },
    Rejected: { className: 'status-rejected', icon: 'bi-x-circle-fill' }
  }[status] || { className: 'status-pending', icon: 'bi-question-circle' };

  return (
    <span className={`status-pill ${config.className}`}>
      <i className={`bi ${config.icon}`} />
      {status}
    </span>
  );
};

export default StatusBadge;
