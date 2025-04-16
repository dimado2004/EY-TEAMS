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
  getDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { FeedbackEntry } from '../types/feedback';
import { activityLogService } from './activityLogService';

const COLLECTION_NAME = 'feedback';

export const feedbackService = {
  async createFeedback(data: Omit<FeedbackEntry, 'id' | 'timestamp' | 'reactions'>) {
    try {
      const feedbackData = {
        ...data,
        timestamp: Timestamp.now(),
        reactions: []
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), feedbackData);
      const newFeedback = { id: docRef.id, ...feedbackData };

      // Créer le log d'activité
      if (!data.private) {
        await activityLogService.createLog({
          type: 'feedback',
          action: 'create',
          userId: data.from.id,
          userName: data.from.name,
          userAvatar: data.from.avatar,
          targetId: data.to.id,
          targetName: data.to.name,
          details: `a donné un feedback à ${data.to.name}`,
          metadata: {
            type: data.type,
            category: data.category
          }
        });
      }

      return newFeedback;
    } catch (error) {
      console.error('Error creating feedback:', error);
      throw error;
    }
  },

  async updateFeedback(id: string, data: Partial<FeedbackEntry>) {
    try {
      const updateData = {
        ...data,
        updatedAt: Timestamp.now()
      };

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);
      return { id, ...updateData };
    } catch (error) {
      console.error('Error updating feedback:', error);
      throw error;
    }
  },

  async deleteFeedback(id: string) {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
      console.error('Error deleting feedback:', error);
      throw error;
    }
  },

  async getFeedbackForUser(userId: string): Promise<FeedbackEntry[]> {
    try {
      // Vérifier que l'ID utilisateur est valide
      if (!userId) {
        console.warn('getFeedbackForUser called with invalid userId');
        return [];
      }
      
      const q = query(
        collection(db, COLLECTION_NAME),
        where('to.id', '==', userId),
        orderBy('timestamp', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as FeedbackEntry[];
    } catch (error) {
      console.error('Error getting feedback:', error);
      return []; // Retourner un tableau vide en cas d'erreur
    }
  },

  async addReaction(feedbackId: string, userId: string, type: 'like' | 'helpful') {
    try {
      const feedbackRef = doc(db, COLLECTION_NAME, feedbackId);
      const feedback = await this.getFeedback(feedbackId);
      
      const reaction = {
        type,
        userId,
        timestamp: Timestamp.now()
      };

      await updateDoc(feedbackRef, {
        reactions: [...feedback.reactions, reaction]
      });

      // Créer le log d'activité
      if (!feedback.private) {
        await activityLogService.createLog({
          type: 'feedback',
          action: 'update',
          userId,
          userName: 'Utilisateur', // À adapter selon votre logique
          userAvatar: '',
          targetId: feedbackId,
          targetName: feedback.from.name,
          details: `a réagi au feedback de ${feedback.from.name}`,
          metadata: {
            reactionType: type
          }
        });
      }
    } catch (error) {
      console.error('Error adding reaction:', error);
      throw error;
    }
  },

  async getFeedback(id: string): Promise<FeedbackEntry> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        throw new Error('Feedback not found');
      }
      return { id: docSnap.id, ...docSnap.data() } as FeedbackEntry;
    } catch (error) {
      console.error('Error getting feedback:', error);
      throw error;
    }
  }
};

export default feedbackService;