import { useEffect } from 'react';
import { getSocket } from '@/services/socket';
import { useNotifications } from '@/context/NotificationContext';
import { useAuth } from '@/context/AuthContext';

export function useSocketEvents(onDashboardUpdate?: () => void) {
  const { addNotification } = useNotifications();
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;

    const socket = getSocket();

    socket.on('activity:new', (data) => {
      addNotification({
        type: 'activity',
        title: 'New Activity',
        message: `${data.employeeName}: ${data.action}`,
      });
      onDashboardUpdate?.();
    });

    socket.on('alert:new', (data) => {
      const isHoneytoken = data.honeytokenTriggered;
      addNotification({
        type: 'alert',
        title: isHoneytoken ? '🚨 HONEYTOKEN TRIGGERED' : 'Threat Detected',
        message: data.alert?.title || data.alert?.description || 'New security alert',
        severity: 'critical',
      });
      onDashboardUpdate?.();
    });

    socket.on('risk:update', (data) => {
      addNotification({
        type: 'risk',
        title: 'Risk Score Updated',
        message: `${data.employeeName}: Risk ${data.riskScore} (${data.riskLevel})`,
        severity: data.riskScore > 70 ? 'critical' : undefined,
      });
      onDashboardUpdate?.();
    });

    socket.on('honeytoken:created', (data) => {
      addNotification({
        type: 'honeytoken',
        title: 'Honeytoken Deployed',
        message: `Decoy placed for ${data.employeeName}`,
      });
      onDashboardUpdate?.();
    });

    return () => {
      socket.off('activity:new');
      socket.off('alert:new');
      socket.off('risk:update');
      socket.off('honeytoken:created');
    };
  }, [token, addNotification, onDashboardUpdate]);
}
