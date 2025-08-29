import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { Appointment } from '../types';

// Configurar el comportamiento de las notificaciones
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const notificationService = {
  // Registrar para notificaciones push
  async registerForPushNotificationsAsync(): Promise<string | null> {
    let token = null;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('appointments', {
        name: 'Appointment Reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return null;
      }
      
      try {
        // Obtener el token de notificación - simplificado para desarrollo
        const pushTokenData = await Notifications.getExpoPushTokenAsync();
        token = pushTokenData.data;
      } catch (error) {
        console.log('Error getting push token:', error);
      }
    } else {
      console.log('Must use physical device for Push Notifications');
    }

    return token;
  },

  // Programar notificación local para una cita
  async scheduleAppointmentNotification(appointment: Appointment): Promise<string | null> {
    try {
      const appointmentDateTime = new Date(`${appointment.date}T${appointment.time}`);
      const notificationTime = new Date(appointmentDateTime.getTime() - 15 * 60 * 1000); // 15 minutos antes
      
      // Verificar que la notificación sea en el futuro
      const now = new Date();
      if (notificationTime <= now) {
        console.log('No se puede programar notificación para el pasado');
        return null;
      }

      // Calcular segundos hasta la notificación
      const secondsUntilNotification = Math.floor((notificationTime.getTime() - now.getTime()) / 1000);
      
      if (secondsUntilNotification <= 0) {
        console.log('Tiempo insuficiente para programar notificación');
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Recordatorio de Cita 📅',
          body: `Tu cita "${appointment.reason}" es en 15 minutos`,
          data: { 
            appointmentId: appointment.id,
            type: 'appointment_reminder'
          },
        },
        trigger: null, // Enviar inmediatamente para testing
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  },

  // Cancelar notificación
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  },

  // Obtener todas las notificaciones programadas
  async getAllScheduledNotifications() {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      return notifications;
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  },

  // Cancelar todas las notificaciones
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  },

  // Simular envío de notificación push (para demostración)
  async sendPushNotification(title: string, body: string, data?: any): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
        },
        trigger: null, // Enviar inmediatamente
      });
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  }
};
