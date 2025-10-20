import { useToastContext } from '@/context/ToastContext';

/**
 * Usage:
 *  const { toast } = useToast();
 *  toast.show('message', 'info');
 *  toast.show('Quick toast', 'info', { dismissDuration: 1000 })
 *  toast.show('Persistent toast with manual dismiss', 'warn', { dismissDuration: 0 })
 */
export const useToast = () => {
  const { show, dismiss, clear } = useToastContext();

  const toast = {
    show,
    dismiss,
    clear,
  };

  return { toast };
};
