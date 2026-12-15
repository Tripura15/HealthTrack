import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function NotificationBanner({ notification, onDismiss }) {
  if (!notification) {
    return null;
  }

  const isSuccess = notification.type === 'success';

  return (
    <div
      className={`notification ${
        isSuccess ? 'notification-success' : 'notification-error'
      }`}
      role="alert"
    >
      <div className="notification-body">
        {isSuccess ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        <span>{notification.message}</span>
      </div>
      <button
        type="button"
        className="notification-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}
