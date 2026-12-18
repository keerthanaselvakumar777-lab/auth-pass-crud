import { createContext, useCallback, useContext, useState } from 'react';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'success', duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setNotifications((prev) => [...prev, { id, message, type }]);

      if (duration > 0) {
        setTimeout(() => {
          removeNotification(id);
        }, duration);
      }
    },
    [removeNotification]
  );

  return (
    <NotificationContext.Provider value={{ notify, removeNotification }}>
      {children}
      <div className="toast-container-custom" aria-live="polite" aria-atomic="true">
        {notifications.map((item) => (
          <div
            key={item.id}
            className={`alert alert-${item.type === 'error' ? 'danger' : item.type} alert-dismissible shadow-sm d-flex align-items-center mb-2`}
            role="alert"
          >
            <i
              className={`bi ${
                item.type === 'success'
                  ? 'bi-check-circle-fill'
                  : item.type === 'error' || item.type === 'danger'
                  ? 'bi-exclamation-triangle-fill'
                  : 'bi-info-circle-fill'
              } me-2`}
            />
            <div className="flex-grow-1 small fw-medium">{item.message}</div>
            <button
              type="button"
              className="btn-close ms-2"
              aria-label="Close"
              onClick={() => removeNotification(item.id)}
            />
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return ctx;
};
