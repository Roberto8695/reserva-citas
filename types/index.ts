export interface User {
  uid: string;
  email: string;
  displayName?: string;
  pushToken?: string;
}

export interface Appointment {
  id?: string;
  userId: string;
  date: string; // Formato: "YYYY-MM-DD"
  time: string; // Formato: "HH:MM"
  reason: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string | any; // Puede ser string ISO o Timestamp de Firestore
  notificationScheduled?: boolean;
}

export interface NotificationData {
  appointmentId: string;
  title: string;
  body: string;
  scheduledTime: string;
}
