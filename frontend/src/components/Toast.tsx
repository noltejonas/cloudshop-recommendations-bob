import React, { useEffect } from 'react';
import { ToastNotification } from '@carbon/react';
import { CheckmarkFilled, ErrorFilled, InformationFilled, WarningFilled } from '@carbon/icons-react';
import './Toast.scss';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  subtitle?: string;
  duration?: number;
  onClose: (id: string) => void;
}

const getToastKind = (type: ToastType): 'success' | 'error' | 'warning' | 'info' => {
  return type;
};

export const Toast: React.FC<ToastProps> = ({
  id,
  type,
  title,
  subtitle,
  duration = 5000,
  onClose
}) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose(id);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  return (
    <ToastNotification
      kind={getToastKind(type)}
      title={title}
      subtitle={subtitle}
      timeout={duration}
      onClose={() => onClose(id)}
      className="cloudshop-toast"
      lowContrast
    />
  );
};

interface ToastContainerProps {
  toasts: ToastProps[];
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts }) => {
  return (
    <div className="toast-container" role="region" aria-label="Notifications">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} />
      ))}
    </div>
  );
};

export default Toast;

// Made with Bob
