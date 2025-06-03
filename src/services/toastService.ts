import toast from 'react-hot-toast';
import { toastConfig } from '../config/toast';

export const toastService = {
  success(message: string, id?: string) {
    return toast.success(message, {
      ...toastConfig.success,
      ...(id ? { id } : {}),
    });
  },

  error(message: string, id?: string) {
    return toast.error(message, {
      ...toastConfig.error,
      ...(id ? { id } : {}),
    });
  },

  loading(message: string, id?: string) {
    return toast.loading(message, {
      ...toastConfig.loading,
      ...(id ? { id } : {}),
    });
  },

  dismiss(toastId?: string) {
    if (toastId) {
      toast.dismiss(toastId);
    } else {
      toast.dismiss();
    }
  },
}; 