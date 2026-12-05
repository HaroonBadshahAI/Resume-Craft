import React from 'react';
import { useResumeStore } from '../../lib/resume/store';
import { ToastContainer, ToastItem } from '../ui';

export const ToastViewport: React.FC = () => {
  const toasts = useResumeStore((s) => s.toasts);
  const dismissToast = useResumeStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <ToastContainer>
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          id={toast.id}
          type={toast.type}
          title={toast.title}
          description={toast.description}
          onDismiss={dismissToast}
        />
      ))}
    </ToastContainer>
  );
};
