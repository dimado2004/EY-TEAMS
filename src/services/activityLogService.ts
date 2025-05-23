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
  getDoc,
  where,
  limit as firestoreLimit
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { ActivityLog } from '../types/activityLog';

const COLLECTION_NAME = 'activityLogs';

export const activityLogService = {
  async createLog(data: Omit<ActivityLog, 'id' | 'timestamp'>) {
    try {
      // Clean any undefined values from the data and metadata
      const cleanedData = {...data};
      
      // Special handling for metadata to remove any undefined values
      if (cleanedData.metadata) {
        const cleanMetadata = {};
        Object.entries(cleanedData.metadata).forEach(([key, value]) => {
          if (value !== undefined) {
            cleanMetadata[key] = value;
          } else {
            console.warn(`Removing undefined value for metadata key: ${key}`);
          }
        });
        cleanedData.metadata = cleanMetadata;
      }
      
      // Prepare log data
      const logData = {
        ...cleanedData,
        timestamp: Timestamp.now()
      };
      
      console.log("Creating activity log with data:", JSON.stringify(logData, null, 2));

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
        firestoreLimit(limitCount)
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
        firestoreLimit(limitCount)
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
        firestoreLimit(limitCount)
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