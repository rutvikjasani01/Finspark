import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { Notification } from '@/types';

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'timestamp'>) => void;
  dismissNotification: (id: string) => void;
  clearAll: () => void;
  showAlertPopup: boolean;
  alertPopup: Notification | null;
  setShowAlertPopup: (show: boolean) => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [alertPopup, setAlertPopup] = useState<Notification | null>(null);

  const addNotification = useCallback((n: Omit<Notification, 'id' | 'timestamp'>) => {
    const notification: Notification = {
      ...n,
      id: Math.random().toString(36).slice(2),
      timestamp: new Date(),
    };
    setNotifications((prev) => [notification, ...prev].slice(0, 50));

    if (n.type === 'alert' || n.severity === 'critical') {
      setAlertPopup(notification);
      setShowAlertPopup(true);
    }
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => setNotifications([]), []);

  return (
    <NotificationContext.Provider value={{
      notifications, addNotification, dismissNotification, clearAll,
      showAlertPopup, alertPopup, setShowAlertPopup,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
