// Utilidades para formateo de fechas y validaciones
export const dateUtils = {
  // Formatear fecha para mostrar
  formatDisplayDate: (date: Date): string => {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  },

  // Formatear hora para mostrar
  formatDisplayTime: (date: Date): string => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  // Formatear fecha y hora completa
  formatDateTime: (dateStr: string, timeStr: string): string => {
    const date = new Date(`${dateStr}T${timeStr}`);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  // Verificar si una fecha es futura
  isFutureDate: (dateStr: string, timeStr: string): boolean => {
    const appointmentDate = new Date(`${dateStr}T${timeStr}`);
    return appointmentDate > new Date();
  },

  // Obtener fecha para Firestore (formato ISO string)
  getFirestoreDate: (date: Date): string => {
    return date.toISOString().split('T')[0];
  },

  // Obtener hora para Firestore (formato HH:MM)
  getFirestoreTime: (date: Date): string => {
    return date.toTimeString().split(' ')[0].substring(0, 5);
  },

  // Calcular tiempo hasta la cita
  getTimeUntilAppointment: (dateStr: string, timeStr: string): string => {
    const appointmentDate = new Date(`${dateStr}T${timeStr}`);
    const now = new Date();
    const diff = appointmentDate.getTime() - now.getTime();

    if (diff <= 0) {
      return 'Ya pasó';
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) {
      return `En ${days} día${days > 1 ? 's' : ''}`;
    } else if (hours > 0) {
      return `En ${hours} hora${hours > 1 ? 's' : ''}`;
    } else if (minutes > 0) {
      return `En ${minutes} minuto${minutes > 1 ? 's' : ''}`;
    } else {
      return 'Ahora';
    }
  },
};

// Utilidades para validaciones
export const validationUtils = {
  // Validar email
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validar contraseña
  isValidPassword: (password: string): boolean => {
    return password.length >= 6;
  },

  // Validar que la fecha sea futura
  isValidAppointmentDate: (date: Date): boolean => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30); // Al menos 30 minutos en el futuro
    return date > now;
  },

  // Validar motivo de cita
  isValidReason: (reason: string): boolean => {
    return reason.trim().length >= 3;
  },
};

// Utilidades para errores de Firebase
export const firebaseErrorUtils = {
  getErrorMessage: (error: any): string => {
    if (!error?.code) {
      return 'Ocurrió un error inesperado';
    }

    switch (error.code) {
      case 'auth/user-not-found':
        return 'Usuario no encontrado';
      case 'auth/wrong-password':
        return 'Contraseña incorrecta';
      case 'auth/email-already-in-use':
        return 'El email ya está en uso';
      case 'auth/weak-password':
        return 'La contraseña debe tener al menos 6 caracteres';
      case 'auth/invalid-email':
        return 'Email inválido';
      case 'auth/too-many-requests':
        return 'Demasiados intentos fallidos. Intenta más tarde';
      case 'permission-denied':
        return 'No tienes permisos para realizar esta acción';
      case 'unavailable':
        return 'Servicio no disponible. Verifica tu conexión';
      default:
        return error.message || 'Ocurrió un error inesperado';
    }
  },
};
