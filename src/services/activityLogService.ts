import { 
  collection,
  addDoc,
  query,
  orderBy,
  getDocs,
  Timestamp,
  limit,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { ActivityLog } from '../types/activityLog';

const COLLECTION_NAME = 'activityLogs';

export const activityLogService = {
  async createLog(data: Omit<ActivityLog, 'id' | 'timestamp'>) {
    try {
      const logData = {
        ...data,
        timestamp: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), logData);
      return { id: docRef.id, ...logData };
    } catch (error) {
      console.error('Error creating activity log:', error);
      throw error;
    }
  },

  async getLogs(limitCount = 100) {
    try {
      const logsQuery = query(
        collection(db, COLLECTION_NAME),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );
      
      const snapshot = await getDocs(logsQuery);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ActivityLog[];
    } catch (error) {
      console.error('Error getting activity logs:', error);
      throw error;
    }
  },

  async getLogsByUser(userId: string, limitCount = 50) {
    try {
      const logsQuery = query(
        collection(db, COLLECTION_NAME),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );
      
      const snapshot = await getDocs(logsQuery);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ActivityLog[];
    } catch (error) {
      console.error('Error getting user activity logs:', error);
      throw error;
    }
  },

  async getLogsByType(type: ActivityLog['type'], limitCount = 50) {
    try {
      const logsQuery = query(
        collection(db, COLLECTION_NAME),
        where('type', '==', type),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );
      
      const snapshot = await getDocs(logsQuery);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ActivityLog[];
    } catch (error) {
      console.error('Error getting activity logs by type:', error);
      throw error;
    }
  }
};