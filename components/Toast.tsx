import React, { useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const bgColor = {
    success: 'bg-emerald-500',
    error: 'bg-rose-500',
    info: 'bg-indigo-500',
    warning: 'bg-amber-500'
  }[type];

  const icon = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
    warning: '⚠'
  }[type];

  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[500] animate-fade-in-up`}>
      <div className={`${bgColor} text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/20 backdrop-blur-md`}>
        <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center font-bold">{icon}</span>
        <span className="text-sm font-bold tracking-tight">{message}</span>
        <button onClick={onClose} className="ml-2 hover:bg-white/10 w-5 h-5 rounded-full flex items-center justify-center transition-colors">✕</button>
      </div>
    </div>
  );
};
