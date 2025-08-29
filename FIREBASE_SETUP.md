# Configuración de Firebase (Opcional)

La aplicación actualmente funciona con almacenamiento local (AsyncStorage) para demostración. Para habilitar Firebase y tener una base de datos remota real, sigue estos pasos:

## 1. Configurar Firebase en la Consola

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto
3. Habilita Authentication con Email/Password
4. Crea una base de datos Firestore
5. Obtén la configuración del proyecto

## 2. Actualizar la configuración

1. Edita `config/firebase.ts` con tu configuración real:

```typescript
const firebaseConfig = {
  apiKey: "tu-api-key-real",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto-id",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456789",
  appId: "tu-app-id"
};
```

## 3. Activar Firebase en el código

### AuthContext.tsx
Reemplaza el contenido de `contexts/AuthContext.tsx` con:

```typescript
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from '../config/firebase';
import { User } from '../types';

// ... resto del código original de Firebase Auth
```

### appointmentService.ts
Reemplaza el contenido de `services/appointmentService.ts` con:

```typescript
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Appointment } from '../types';

// ... resto del código original de Firestore
```

## 4. Configurar reglas de Firestore

En la consola de Firebase, configura estas reglas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /appointments/{appointmentId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## 5. Habilitar notificaciones push reales

Para notificaciones push reales con FCM:

1. En Firebase Console, ve a Project Settings > Cloud Messaging
2. Genera un certificado de servidor
3. Configura el servidor para enviar notificaciones push

## Estado actual vs Firebase

### Actual (Demo con AsyncStorage):
- ✅ Funciona sin configuración
- ✅ Datos locales en el dispositivo
- ✅ Login/registro simulado
- ✅ Notificaciones locales
- ❌ No sincronización entre dispositivos
- ❌ Datos se pierden al desinstalar

### Con Firebase:
- ✅ Datos sincronizados en la nube
- ✅ Autenticación real
- ✅ Acceso desde múltiples dispositivos
- ✅ Notificaciones push remotas
- ⚙️ Requiere configuración
- ⚙️ Necesita conexión a internet

## Para desarrollar sin Firebase

La aplicación actual es totalmente funcional para desarrollo y demostración. Puedes:

1. Probar todas las funcionalidades
2. Crear y gestionar citas
3. Ver el historial
4. Recibir notificaciones locales
5. Sistema de autenticación básico

Cuando estés listo para producción, simplemente activa Firebase siguiendo los pasos anteriores.
