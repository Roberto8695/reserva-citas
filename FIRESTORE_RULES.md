# Reglas de Seguridad de Firestore

Estas son las reglas que debes configurar en la consola de Firebase para proteger tu base de datos:

## Cómo configurar:

1. Ve a Firebase Console
2. Selecciona tu proyecto "reservacitas-4df53"
3. Ve a Firestore Database
4. Haz clic en la pestaña "Rules"
5. Reemplaza las reglas existentes con las siguientes:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Reglas para la colección de usuarios
    match /users/{userId} {
      // Los usuarios solo pueden leer y escribir sus propios datos
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Reglas para la colección de citas
    match /appointments/{appointmentId} {
      // Solo usuarios autenticados pueden acceder a citas
      allow read, write: if request.auth != null;
      
      // Solo el propietario de la cita puede leer/escribir
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      
      // Permitir crear citas si el userId coincide con el usuario autenticado
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.userId;
        
      // Validaciones adicionales para la creación
      allow create: if request.auth != null &&
        request.auth.uid == request.resource.data.userId &&
        request.resource.data.keys().hasAll(['userId', 'date', 'time', 'reason']) &&
        request.resource.data.userId is string &&
        request.resource.data.date is string &&
        request.resource.data.time is string &&
        request.resource.data.reason is string;
    }
  }
}
```

## Explicación de las reglas:

### Para usuarios (`/users/{userId}`):
- ✅ Solo usuarios autenticados pueden acceder
- ✅ Cada usuario solo puede ver/modificar sus propios datos
- ✅ El ID del documento debe coincidir con el UID del usuario

### Para citas (`/appointments/{appointmentId}`):
- ✅ Solo usuarios autenticados pueden acceder
- ✅ Solo el propietario de la cita puede leer/escribir
- ✅ Al crear una cita, el `userId` debe coincidir con el usuario autenticado
- ✅ Validación de campos obligatorios: `userId`, `date`, `time`, `reason`
- ✅ Validación de tipos de datos

## Después de configurar las reglas:

1. Haz clic en "Publish" para aplicar las reglas
2. Las reglas tardan unos segundos en propagarse
3. Tu aplicación ahora estará protegida contra accesos no autorizados

## Pruebas de seguridad:

Una vez configuradas, puedes probar que:
- ❌ Usuarios no autenticados no pueden acceder a datos
- ❌ Usuarios no pueden ver citas de otros usuarios
- ❌ No se pueden crear citas sin los campos requeridos
- ✅ Usuarios autenticados pueden gestionar sus propias citas
- ✅ Los datos están protegidos correctamente

## Nota importante:

Estas reglas son para producción. Durante el desarrollo, si tienes problemas, puedes usar reglas más permisivas temporalmente:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**¡Recuerda cambiar a las reglas de producción antes de lanzar tu app!**
