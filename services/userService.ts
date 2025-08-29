import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { User } from '../types';

const USERS_COLLECTION = 'users';

export const userService = {
  // Obtener datos del usuario
  async getUserData(userId: string): Promise<User | null> {
    try {
      const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId));
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        return {
          uid: userId,
          email: data.email,
          displayName: data.displayName,
          pushToken: data.pushToken,
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting user data:', error);
      throw error;
    }
  },

  // Actualizar token de notificaciones
  async updatePushToken(userId: string, pushToken: string): Promise<void> {
    try {
      const userRef = doc(db, USERS_COLLECTION, userId);
      await updateDoc(userRef, {
        pushToken: pushToken,
        lastTokenUpdate: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error updating push token:', error);
      throw error;
    }
  },

  // Crear o actualizar perfil de usuario
  async createOrUpdateUserProfile(userId: string, userData: Partial<User>): Promise<void> {
    try {
      const userRef = doc(db, USERS_COLLECTION, userId);
      await setDoc(userRef, {
        ...userData,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } catch (error) {
      console.error('Error creating/updating user profile:', error);
      throw error;
    }
  },

  // Actualizar nombre de usuario
  async updateDisplayName(userId: string, displayName: string): Promise<void> {
    try {
      const userRef = doc(db, USERS_COLLECTION, userId);
      await updateDoc(userRef, {
        displayName: displayName,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error updating display name:', error);
      throw error;
    }
  },
};
