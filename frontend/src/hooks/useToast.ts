import { useState, useCallback } from 'react';
import { ToastType, ToastProps } from '../components/Toast';

let toastId = 0;

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const addToast = useCallback((
    type: ToastType,
    title: string,
    subtitle?: string,
    duration?: number
  ) => {
    const id = `toast-${toastId++}`;
    const newToast: ToastProps = {
      id,
      type,
      title,
      subtitle,
      duration,
      onClose: removeToast
    };

    setToasts((prev) => [...prev, newToast]);
    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const success = useCallback((title: string, subtitle?: string, duration?: number) => {
    return addToast('success', title, subtitle, duration);
  }, [addToast]);

  const error = useCallback((title: string, subtitle?: string, duration?: number) => {
    return addToast('error', title, subtitle, duration);
  }, [addToast]);

  const warning = useCallback((title: string, subtitle?: string, duration?: number) => {
    return addToast('warning', title, subtitle, duration);
  }, [addToast]);

  const info = useCallback((title: string, subtitle?: string, duration?: number) => {
    return addToast('info', title, subtitle, duration);
  }, [addToast]);

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  return {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    warning,
    info,
    clearAll
  };
};

export default useToast;

// Made with Bob
