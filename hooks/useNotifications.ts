// Hook personalizado para gestionar las notificaciones
import { useEffect, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { notificationService } from '@/services/notificationService';

export function useNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string>('');
  const [notification, setNotification] = useState<Notifications.Notification | null>(null);

  useEffect(() => {
    // Registrar para notificaciones push
    notificationService.registerForPushNotificationsAsync()
      .then((token) => {
        if (token) {
          setExpoPushToken(token);
        }
      })
      .catch((error) => {
        console.error('Error registering for push notifications:', error);
      });

    // Listener para notificaciones recibidas
    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
    });

    // Listener para cuando el usuario toca una notificación
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification response:', response);
      // Aquí puedes navegar a una pantalla específica si es necesario
    });

    return () => {
      Notifications.removeNotificationSubscription(notificationListener);
      Notifications.removeNotificationSubscription(responseListener);
    };
  }, []);

  return {
    expoPushToken,
    notification,
  };
}
