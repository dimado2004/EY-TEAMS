import { ToastOptions } from 'react-hot-toast';

interface CustomToastOptions extends ToastOptions {
  style?: React.CSSProperties;
}

const TOAST_DURATION = 5000; // 5 secondes pour tous les toasts

const baseToastStyle: React.CSSProperties = {
  background: '#1E293B', // slate-800
  color: '#FFFFFF',
  padding: '16px',
  borderRadius: '12px',
  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  fontSize: '0.875rem',
  maxWidth: '400px',
  width: '100%',
  zIndex: 9999, // Assure que les toasts sont toujours au premier plan
};

export const toastConfig: Record<'success' | 'error' | 'loading', CustomToastOptions> = {
  success: {
    duration: TOAST_DURATION,
    position: 'top-center',
    style: {
      ...baseToastStyle,
      borderLeft: '4px solid #10B981', // emerald-500
    },
  },
  error: {
    duration: TOAST_DURATION,
    position: 'top-center',
    style: {
      ...baseToastStyle,
      borderLeft: '4px solid #EF4444', // red-500
    },
  },
  loading: {
    duration: TOAST_DURATION,
    position: 'top-center',
    style: {
      ...baseToastStyle,
      borderLeft: '4px solid #6366F1', // indigo-500
    },
  },
}; 