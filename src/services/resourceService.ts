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
import type { Resource, ResourceType, ResourceStatus } from '../types/resource';
import { activityLogService } from './activityLogService';

const COLLECTION_NAME = 'resources';

export const resourceService = {
  async createResource(data: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>, createdBy: string) {
    try {
      const resourceData = {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), resourceData);
      
      // Créer log d'activité
      await activityLogService.createLog({
        type: 'settings',
        action: 'create',
        userId: createdBy,
        userName: 'Utilisateur', // À adapter selon votre logique
        userAvatar: '',
        targetId: docRef.id,
        targetName: data.name,
        details: `a ajouté une nouvelle ressource "${data.name}"`,
        metadata: {
          type: data.type,
          status: data.status
        }
      });
      
      return { id: docRef.id, ...resourceData };
    } catch (error) {
      console.error('Error creating resource:', error);
      throw error;
    }
  },

  async updateResource(id: string, data: Partial<Resource>, updatedBy: string) {
    try {
      const updateData = {
        ...data,
        updatedAt: Timestamp.now()
      };

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);
      
      // Créer log d'activité
      await activityLogService.createLog({
        type: 'settings',
        action: 'update',
        userId: updatedBy,
        userName: 'Utilisateur', // À adapter selon votre logique
        userAvatar: '',
        targetId: id,
        targetName: data.name || 'Ressource',
        details: `a mis à jour la ressource "${data.name || 'Ressource'}"`,
        metadata: {
          type: data.type,
          status: data.status,
          assignedTo: data.assignedTo
        }
      });
      
      return { id, ...updateData };
    } catch (error) {
      console.error('Error updating resource:', error);
      throw error;
    }
  },

  async deleteResource(id: string, deletedBy: string) {
    try {
      // Récupérer les informations de la ressource pour le log
      const resourceRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(resourceRef);
      const resourceData = docSnap.exists() ? docSnap.data() : null;
      
      await deleteDoc(resourceRef);
      
      if (resourceData) {
        // Créer log d'activité
        await activityLogService.createLog({
          type: 'settings',
          action: 'delete',
          userId: deletedBy,
          userName: 'Utilisateur', // À adapter selon votre logique
          userAvatar: '',
          targetId: id,
          targetName: resourceData.name,
          details: `a supprimé la ressource "${resourceData.name}"`,
          metadata: {
            type: resourceData.type,
            status: resourceData.status
          }
        });
      }
      
      return { success: true };
    } catch (error) {
      console.error('Error deleting resource:', error);
      throw error;
    }
  },

  async getAllResources() {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy('updatedAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Resource[];
    } catch (error) {
      console.error('Error getting resources:', error);
      throw error;
    }
  },

  async getResourcesByType(type: ResourceType) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('type', '==', type),
        orderBy('updatedAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Resource[];
    } catch (error) {
      console.error(`Error getting resources of type ${type}:`, error);
      throw error;
    }
  },

  async getResourcesByStatus(status: ResourceStatus) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('status', '==', status),
        orderBy('updatedAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Resource[];
    } catch (error) {
      console.error(`Error getting resources with status ${status}:`, error);
      throw error;
    }
  },

  async getResourcesByAssignee(userId: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('assignedTo', '==', userId),
        orderBy('updatedAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Resource[];
    } catch (error) {
      console.error(`Error getting resources assigned to ${userId}:`, error);
      throw error;
    }
  },

  async getResource(id: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Resource not found');
      }
      
      return { id: docSnap.id, ...docSnap.data() } as Resource;
    } catch (error) {
      console.error('Error getting resource:', error);
      throw error;
    }
  }
};

export default resourceService;