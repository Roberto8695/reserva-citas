import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import { useAuth } from '@/contexts/AuthContext';
import { appointmentService } from '@/services/appointmentService';
import { notificationService } from '@/services/notificationService';
import DateTimePickerComponent from '@/components/DateTimePickerComponent';
import { Appointment } from '@/types';

export default function HomeScreen() {
  const { user } = useAuth();
  const [date, setDate] = useState(new Date());
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    loadUpcomingAppointments();
    requestNotificationPermissions();
  }, []);

  const requestNotificationPermissions = async () => {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Notification permissions not granted');
      }
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
    }
  };

  const loadUpcomingAppointments = async () => {
    if (!user) return;
    
    try {
      const appointments = await appointmentService.getUpcomingAppointments(user.uid);
      setUpcomingAppointments(appointments.slice(0, 3)); // Mostrar solo las próximas 3
    } catch (error) {
      console.error('Error loading appointments:', error);
    }
  };

  const handleCreateAppointment = async () => {
    if (!user) return;

    if (!reason.trim()) {
      Alert.alert('Error', 'Por favor ingresa el motivo de la cita');
      return;
    }

    // Verificar que la fecha sea futura
    if (date <= new Date()) {
      Alert.alert('Error', 'La fecha debe ser futura');
      return;
    }

    setLoading(true);
    try {
      const appointment: Omit<Appointment, 'id' | 'createdAt'> = {
        userId: user.uid,
        date: date.toISOString().split('T')[0],
        time: date.toTimeString().split(' ')[0].substring(0, 5),
        reason: reason.trim(),
        status: 'scheduled',
        notificationScheduled: false,
      };

      const appointmentId = await appointmentService.createAppointment(appointment);
      
      // Programar notificación
      const notificationId = await notificationService.scheduleAppointmentNotification({
        ...appointment,
        id: appointmentId,
        createdAt: new Date().toISOString(),
      });

      if (notificationId) {
        await appointmentService.updateAppointment(appointmentId, {
          notificationScheduled: true,
        });
      }

      Alert.alert('Éxito', 'Cita creada exitosamente');
      setReason('');
      setDate(new Date());
      loadUpcomingAppointments();
    } catch (error) {
      console.error('Error creating appointment:', error);
      Alert.alert('Error', 'No se pudo crear la cita');
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateStr: string, timeStr: string) => {
    const date = new Date(`${dateStr}T${timeStr}`);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.title}>Reservar Nueva Cita</Text>
          
          <View style={styles.formContainer}>
            <Text style={styles.label}>Fecha y Hora</Text>
            <DateTimePickerComponent
              date={date}
              onDateChange={setDate}
            />

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Motivo de la cita</Text>
              <TextInput
                style={styles.textArea}
                value={reason}
                onChangeText={setReason}
                placeholder="Describe el motivo de tu cita..."
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleCreateAppointment}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Creando...' : 'Reservar Cita'}
              </Text>
            </TouchableOpacity>
          </View>

          {upcomingAppointments.length > 0 && (
            <View style={styles.upcomingContainer}>
              <Text style={styles.sectionTitle}>Próximas Citas</Text>
              {upcomingAppointments.map((appointment) => (
                <View key={appointment.id} style={styles.appointmentCard}>
                  <Text style={styles.appointmentDate}>
                    {formatDateTime(appointment.date, appointment.time)}
                  </Text>
                  <Text style={styles.appointmentReason}>
                    {appointment.reason}
                  </Text>
                  <View style={styles.appointmentStatus}>
                    <Text style={styles.statusText}>
                      {appointment.status === 'scheduled' ? 'Programada' : appointment.status}
                    </Text>
                    {appointment.notificationScheduled && (
                      <Text style={styles.notificationText}>🔔 Recordatorio activado</Text>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  inputContainer: {
    marginTop: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
    color: '#333',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    minHeight: 80,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  upcomingContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  appointmentCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  appointmentDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  appointmentReason: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  appointmentStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#28a745',
    fontWeight: '500',
  },
  notificationText: {
    fontSize: 12,
    color: '#ffc107',
  },
});
