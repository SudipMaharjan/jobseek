/**
 * ToastContainer is the outer container where the actual toasts are rendered.
 * It acts like a parent container for all the toasts
 */
'use client';

import { useToastContext } from '@/context/ToastContext';
import { ToastItem } from './ToastItem';

export function ToastContainer() {
  const { toasts } = useToastContext();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
