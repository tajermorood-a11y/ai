import React from 'react';

interface ToastProps {
  message: string | null;
  type: 'success' | 'error';
}

export const Toast: React.FC<ToastProps> = ({ message, type }) => {
  if (!message) return null;

  return (
    <div
      id="toast"
      className={`fixed bottom-6 right-6 z-[9999] rounded-[8px] px-6 py-3.5 text-sm font-medium shadow-xl transition-all duration-300 ease-out flex items-center gap-2 ${
        type === 'error'
          ? 'bg-[var(--md-sys-color-error)] text-[var(--md-sys-color-on-error)]'
          : 'bg-[var(--md-sys-color-on-surface)] text-[var(--md-sys-color-surface)]'
      }`}
    >
      <span className="ms-icon">{type === 'error' ? 'error' : 'check_circle'}</span>
      <span>{message}</span>
    </div>
  );
};
