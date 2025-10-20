'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Toast, ToastType, ToastOptions } from '@/types/toast.types';

const DEFAULT_TOAST_DISMISS_DURATION_MS = 5000;

interface ToastContextType {
  toasts: Toast[];
  show: (message: string, type: ToastType, options?: ToastOptions) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = (message: string, type: ToastType, options?: ToastOptions): string => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const dismissDuration =
      options?.dismissDuration !== undefined
        ? options.dismissDuration
        : DEFAULT_TOAST_DISMISS_DURATION_MS;

    const toast: Toast = {
      id,
      message,
      type,
      timestamp: Date.now(),
      dismissDuration,
    };

    setToasts((prev) => [...prev, toast]);
    return id;
  };

  const dismiss = (id: string): void => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const clear = (): void => {
    setToasts([]);
  };

  const value: ToastContextType = {
    toasts,
    show,
    dismiss,
    clear,
  };

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToastContext(): ToastContextType {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToastContext must be used within a ToastProvider');
  }
  return context;
}
