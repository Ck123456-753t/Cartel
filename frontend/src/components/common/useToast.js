import { useNotificationContext } from '../../app/providers/NotificationProvider.jsx';
export const useToast = () => useNotificationContext().notify;