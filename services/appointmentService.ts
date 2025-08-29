import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Appointment } from '../types';

const APPOINTMENTS_COLLECTION = 'appointments';

export const appointmentService = {
  // Crear una nueva cita
  async createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<string> {
    try {
      const appointmentData = {
        userId: appointment.userId,
        date: appointment.date,
        time: appointment.time,
        reason: appointment.reason,
        status: appointment.status || 'scheduled',
        createdAt: Timestamp.now(),
        notificationScheduled: false,
      };
      
      const docRef = await addDoc(collection(db, APPOINTMENTS_COLLECTION), appointmentData);
      return docRef.id;
    } catch (error) {
      console.error('Error creating appointment:', error);
      throw error;
    }
  },

  // Obtener citas de un usuario
  async getUserAppointments(userId: string): Promise<Appointment[]> {
    try {
      const q = query(
        collection(db, APPOINTMENTS_COLLECTION),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const appointments: Appointment[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        appointments.push({
          id: doc.id,
          userId: data.userId,
          date: data.date,
          time: data.time,
          reason: data.reason,
          status: data.status,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          notificationScheduled: data.notificationScheduled || false,
        });
      });
      
      return appointments;
    } catch (error) {
      console.error('Error fetching appointments:', error);
      throw error;
    }
  },

  // Actualizar una cita
  async updateAppointment(appointmentId: string, updates: Partial<Appointment>): Promise<void> {
    try {
      const appointmentRef = doc(db, APPOINTMENTS_COLLECTION, appointmentId);
      const updateData: any = { ...updates };
      
      // Remover campos que no deben actualizarse
      delete updateData.id;
      delete updateData.createdAt;
      
      await updateDoc(appointmentRef, updateData);
    } catch (error) {
      console.error('Error updating appointment:', error);
      throw error;
    }
  },

  // Eliminar una cita
  async deleteAppointment(appointmentId: string): Promise<void> {
    try {
      const appointmentRef = doc(db, APPOINTMENTS_COLLECTION, appointmentId);
      await deleteDoc(appointmentRef);
    } catch (error) {
      console.error('Error deleting appointment:', error);
      throw error;
    }
  },

  // Obtener citas próximas (para notificaciones)
  async getUpcomingAppointments(userId: string): Promise<Appointment[]> {
    try {
      const q = query(
        collection(db, APPOINTMENTS_COLLECTION),
        where('userId', '==', userId),
        where('status', '==', 'scheduled'),
        orderBy('date', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      const appointments: Appointment[] = [];
      const now = new Date();
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const appointmentDateTime = new Date(`${data.date}T${data.time}`);
        
        // Solo incluir citas futuras
        if (appointmentDateTime > now) {
          appointments.push({
            id: doc.id,
            userId: data.userId,
            date: data.date,
            time: data.time,
            reason: data.reason,
            status: data.status,
            createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
            notificationScheduled: data.notificationScheduled || false,
          });
        }
      });
      
      return appointments.sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA.getTime() - dateB.getTime();
      });
    } catch (error) {
      console.error('Error fetching upcoming appointments:', error);
      throw error;
    }
  }
};
