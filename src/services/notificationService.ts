import { 
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  getDocs,
  Timestamp,
  where,
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Notification } from '../types/notification';
import { toastService } from './toastService';

const COLLECTION_NAME = 'notifications';

export const notificationService = {
  async createNotification(data: Omit<Notification, 'id' | 'timestamp' | 'read'>) {
    try {
      const notificationData = {
        ...data,
        timestamp: Timestamp.now(),
        read: false
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), notificationData);
      toastService.success('✨ Notification créée avec succès');
      return { id: docRef.id, ...notificationData };
    } catch (error) {
      console.error('Error creating notification:', error);
      toastService.error('❌ Erreur lors de la création de la notification');
      throw error;
    }
  },

  async markAsRead(id: string) {
    try {
      await updateDoc(doc(db, COLLECTION_NAME, id), {
        read: true,
        readAt: Timestamp.now()
      });
      toastService.success('✨ Notification marquée comme lue');
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toastService.error('❌ Erreur lors du marquage de la notification');
      throw error;
    }
  },

  async markAllAsRead(userId: string) {
    const loadingId = toastService.loading('🔄 Marquage des notifications en cours...');
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId),
        where('read', '==', false)
      );
      
      const snapshot = await getDocs(q);
      const batch = writeBatch(db);
      
      snapshot.docs.forEach(doc => {
        batch.update(doc.ref, {
          read: true,
          readAt: Timestamp.now()
        });
      });
      
      await batch.commit();
      
      // Fermer d'abord le toast de chargement
      toastService.dismiss(loadingId);
      
      // Afficher le toast de succès avec une durée spécifique
      const successId = toastService.success('✨ Toutes les notifications ont été marquées comme lues');
      
      // Programmer la fermeture du toast de succès
      setTimeout(() => {
        toastService.dismiss(successId);
      }, 5000);
      
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      // Fermer le toast de chargement en cas d'erreur
      toastService.dismiss(loadingId);
      toastService.error('❌ Erreur lors du marquage des notifications');
      throw error;
    }
  },

  async deleteNotification(id: string) {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
      toastService.success('✨ Notification supprimée');
    } catch (error) {
      console.error('Error deleting notification:', error);
      toastService.error('❌ Erreur lors de la suppression de la notification');
      throw error;
    }
  },

  async getNotificationsForUser(userId: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Notification[];
    } catch (error) {
      console.error('Error getting notifications:', error);
      toastService.error('❌ Erreur lors de la récupération des notifications');
      throw error;
    }
  },

  async getUnreadCount(userId: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId),
        where('read', '==', false)
      );
      
      const snapshot = await getDocs(q);
      return snapshot.size;
    } catch (error) {
      console.error('Error getting unread count:', error);
      toastService.error('❌ Erreur lors du comptage des notifications non lues');
      throw error;
    }
  }
};