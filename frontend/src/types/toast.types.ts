export type ToastType = 'info' | 'warn' | 'error' | 'success';

export interface ToastOptions {
  dismissDuration?: number; //in milliseconds, 0 means no auto-dismiss
}

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  timestamp: number;
  dismissDuration: number;
}
