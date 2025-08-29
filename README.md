# Sistema de Reservas de Citas con Notificaciones

Una aplicación móvil desarrollada con React Native y Expo que permite a los usuarios registrarse, iniciar sesión y gestionar citas con notificaciones push.

## Características

- ✅ Autenticación con Firebase Auth
- ✅ Base de datos remota con Firestore
- ✅ Selector de fecha y hora
- ✅ Notificaciones push programadas
- ✅ Historial de citas
- ✅ Interfaz intuitiva y moderna

## Configuración

### 1. Configurar Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita Authentication:
   - Ve a Authentication > Sign-in method
   - Habilita "Email/Password"
4. Habilita Firestore:
   - Ve a Firestore Database
   - Crea una base de datos en modo de prueba
5. Obtén la configuración del proyecto:
   - Ve a Project Settings > General
   - En "Your apps", agrega una nueva app web
   - Copia la configuración de Firebase

### 2. Configurar el proyecto

1. Clona el repositorio o descarga los archivos
2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Configura Firebase:
   - Abre `config/firebase.ts`
   - Reemplaza los valores de `firebaseConfig` con tu configuración real:
   ```typescript
   const firebaseConfig = {
     apiKey: "tu-api-key",
     authDomain: "tu-proyecto.firebaseapp.com",
     projectId: "tu-proyecto-id",
     storageBucket: "tu-proyecto.appspot.com",
     messagingSenderId: "123456789",
     appId: "tu-app-id"
   };
   ```

### 3. Configurar Firestore Rules

En la consola de Firebase, ve a Firestore Database > Rules y configura las siguientes reglas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir acceso a las citas solo al usuario propietario
    match /appointments/{appointmentId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## Ejecutar la aplicación

### Desarrollo

```bash
# Iniciar el servidor de desarrollo
npm start

# Para Android
npm run android

# Para iOS
npm run ios

# Para web
npm run web
```

### Construcción

```bash
# Para construir la app
expo build
```

## Estructura del proyecto

```
├── app/                    # Pantallas de la aplicación
│   ├── (tabs)/            # Navegación por pestañas
│   │   ├── index.tsx      # Pantalla principal (crear citas)
│   │   └── two.tsx        # Historial de citas
│   ├── auth.tsx           # Pantalla de autenticación
│   └── _layout.tsx        # Layout principal
├── components/            # Componentes reutilizables
│   └── DateTimePickerComponent.tsx
├── config/               # Configuración
│   └── firebase.ts       # Configuración de Firebase
├── contexts/             # Contextos de React
│   └── AuthContext.tsx   # Contexto de autenticación
├── services/             # Servicios
│   ├── appointmentService.ts    # Servicio para citas
│   └── notificationService.ts   # Servicio para notificaciones
└── types/                # Tipos TypeScript
    └── index.ts
```

## Funcionalidades

### Autenticación
- Registro de usuarios con email y contraseña
- Inicio de sesión
- Cierre de sesión
- Persistencia de sesión

### Gestión de Citas
- Crear nueva cita con fecha, hora y motivo
- Validación de fechas futuras
- Visualización de próximas citas
- Historial completo de citas
- Cancelación de citas programadas

### Notificaciones
- Notificaciones locales programadas 15 minutos antes de cada cita
- Solicitud automática de permisos
- Gestión de notificaciones por cita

### Interfaz de Usuario
- Diseño moderno y responsivo
- Selector de fecha y hora nativo
- Estados de carga y retroalimentación
- Iconos y colores intuitivos

## Tecnologías utilizadas

- **React Native**: Framework para desarrollo móvil
- **Expo**: Plataforma y herramientas para React Native
- **Firebase Auth**: Autenticación de usuarios
- **Firestore**: Base de datos NoSQL en tiempo real
- **Expo Notifications**: Notificaciones push locales
- **TypeScript**: Tipado estático para JavaScript
- **Expo Router**: Navegación basada en archivos

## Próximas mejoras

- [ ] Notificaciones push remotas con FCM
- [ ] Edición de citas existentes
- [ ] Categorías de citas
- [ ] Recordatorios múltiples
- [ ] Integración con calendario del dispositivo
- [ ] Modo offline con sincronización
- [ ] Exportar citas a PDF

## Notas de desarrollo

- Las notificaciones se programan localmente en el dispositivo
- La validación de fechas asegura que solo se puedan crear citas futuras
- El estado de autenticación se persiste automáticamente
- Las citas se ordenan por fecha en orden descendente
- Los permisos de notificación se solicitan automáticamente al iniciar

## Soporte

Si encuentras algún problema:

1. Verifica que Firebase esté configurado correctamente
2. Asegúrate de que las reglas de Firestore permitan el acceso
3. Comprueba que los permisos de notificación estén habilitados
4. Revisa la consola para errores de desarrollo
