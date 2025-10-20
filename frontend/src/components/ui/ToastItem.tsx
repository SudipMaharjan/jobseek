'use client';

import { useState, useEffect } from 'react';
import { Toast } from '@/types';
import { useToast } from '@/hooks/useToast';

interface ToastItemProps {
  toast: Toast;
}

const toastBorders = {
  info: 'border-blue-500',
  warn: 'border-yellow-500',
  error: 'border-red-500',
  success: 'border-green-500',
};

const toastIconColors = {
  info: 'text-blue-500',
  warn: 'text-yellow-500',
  error: 'text-red-500',
  success: 'text-green-500',
};

const toastProgressColors = {
  info: 'bg-blue-500',
  warn: 'bg-yellow-500',
  error: 'bg-red-500',
  success: 'bg-green-500',
};

const toastIcons = {
  info: '🛈',
  warn: '⚠',
  error: '✕',
  success: '✓',
};

export function ToastItem({ toast }: ToastItemProps) {
  const { toast: toastApi } = useToast();
  const [progress, setProgress] = useState(100);
  const [isDismissing, setIsDismissing] = useState(false);

  const handleDismiss = () => {
    setIsDismissing(true);
    setTimeout(() => {
      toastApi.dismiss(toast.id);
    }, 300);
  };

  useEffect(() => {
    if (toast.dismissDuration === undefined || toast.dismissDuration <= 0) {
      setProgress(100); //keep at 100% for no auto-dismiss
      return;
    }

    const startTime = toast.timestamp;
    const duration = toast.dismissDuration;

    const updateProgress = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const remaining = Math.max(0, duration - elapsed);
      const progressPercentage = (remaining / duration) * 100;

      setProgress(progressPercentage);

      if (progressPercentage > 0) {
        setTimeout(updateProgress, 50); //update for smooth animation
      } else {
        //auto-dismiss with animation
        handleDismiss();
      }
    };

    updateProgress();
  }, [toast.timestamp, toast.dismissDuration]);

  return (
    <div
      className={`
        bg-white rounded-lg shadow-lg
        transition-all duration-300 ease-in-out
        overflow-hidden relative
        border-l-4 ${toastBorders[toast.type]}
        ${
          isDismissing
            ? 'transform translate-x-full opacity-0'
            : 'transform translate-x-0 opacity-100'
        }
      `}
    >
      <div className="p-4 pb-5">
        <div className="flex items-center gap-4">
          <span className={`text-lg flex-shrink-0 ${toastIconColors[toast.type]}`}>
            {toastIcons[toast.type]}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 break-words">{toast.message}</p>
          </div>
          <button
            onClick={handleDismiss}
            className="text-slate-400 hover:text-slate-600 text-xl leading-none font-bold transition-colors duration-200"
            aria-label="Dismiss toast"
          >
            ×
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {toast.dismissDuration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-200">
          <div
            className={`h-full transition-all duration-75 ease-linear ${
              toastProgressColors[toast.type]
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
