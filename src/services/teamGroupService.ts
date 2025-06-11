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
import type { TeamGroup } from '../types/team';
import { activityLogService } from './activityLogService';

const COLLECTION_NAME = 'teamGroups';

export const teamGroupService = {
  async createGroup(data: Omit<TeamGroup, 'id' | 'createdAt' | 'updatedAt'>, createdBy: string) {
    try {
      const groupData = {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), groupData);
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'user',
        action: 'create',
        userId: createdBy,
        userName: 'Administrateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: docRef.id,
        targetName: data.name,
        details: `a créé le groupe "${data.name}"`,
        metadata: {
          memberCount: data.members.length,
          leaderId: data.leaderId
        }
      });
      
      return { id: docRef.id, ...groupData };
    } catch (error) {
      console.error('Error creating team group:', error);
      throw error;
    }
  },

  async updateGroup(id: string, data: Partial<TeamGroup>, updatedBy: string) {
    try {
      const updateData = {
        ...data,
        updatedAt: Timestamp.now()
      };

      // Récupérer les données actuelles pour le log d'activité
      const groupRef = doc(db, COLLECTION_NAME, id);
      const groupDoc = await getDoc(groupRef);
      const currentData = groupDoc.exists() ? groupDoc.data() : null;

      await updateDoc(groupRef, updateData);
      
      // Créer un log d'activité
      if (currentData) {
        await activityLogService.createLog({
          type: 'user',
          action: 'update',
          userId: updatedBy,
          userName: 'Administrateur', // À adapter selon votre contexte
          userAvatar: '',
          targetId: id,
          targetName: data.name || currentData.name,
          details: `a modifié le groupe "${data.name || currentData.name}"`,
          metadata: {
            memberCount: data.members?.length || currentData.members?.length,
            leaderId: data.leaderId || currentData.leaderId
          }
        });
      }
      
      return { id, ...updateData };
    } catch (error) {
      console.error('Error updating team group:', error);
      throw error;
    }
  },

  async deleteGroup(id: string, deletedBy: string) {
    try {
      // Récupérer les données du groupe avant suppression pour le log
      const groupRef = doc(db, COLLECTION_NAME, id);
      const groupDoc = await getDoc(groupRef);
      const groupData = groupDoc.exists() ? groupDoc.data() : null;
      
      await deleteDoc(groupRef);
      
      // Créer un log d'activité
      if (groupData) {
        await activityLogService.createLog({
          type: 'user',
          action: 'delete',
          userId: deletedBy,
          userName: 'Administrateur', // À adapter selon votre contexte
          userAvatar: '',
          targetId: id,
          targetName: groupData.name,
          details: `a supprimé le groupe "${groupData.name}"`,
          metadata: {
            memberCount: groupData.members?.length,
            leaderId: groupData.leaderId
          }
        });
      }
    } catch (error) {
      console.error('Error deleting team group:', error);
      throw error;
    }
  },

  async getAllGroups() {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TeamGroup[];
    } catch (error) {
      console.error('Error getting team groups:', error);
      throw error;
    }
  },
  
  async getGroupsByMember(memberId: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('members', 'array-contains', memberId)
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TeamGroup[];
    } catch (error) {
      console.error('Error getting member groups:', error);
      throw error;
    }
  },
  
  async getGroup(id: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Groupe introuvable');
      }
      
      return { id: docSnap.id, ...docSnap.data() } as TeamGroup;
    } catch (error) {
      console.error('Error getting team group:', error);
      throw error;
    }
  },
  
  async addMemberToGroup(groupId: string, memberId: string, updatedBy: string) {
    try {
      const groupRef = doc(db, COLLECTION_NAME, groupId);
      const groupDoc = await getDoc(groupRef);
      
      if (!groupDoc.exists()) {
        throw new Error('Groupe introuvable');
      }
      
      const groupData = groupDoc.data() as TeamGroup;
      
      // Vérifier si le membre est déjà dans le groupe
      if (groupData.members.includes(memberId)) {
        return groupData;
      }
      
      // Ajouter le membre au groupe
      await updateDoc(groupRef, {
        members: [...groupData.members, memberId],
        updatedAt: Timestamp.now()
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'user',
        action: 'update',
        userId: updatedBy,
        userName: 'Administrateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: groupId,
        targetName: groupData.name,
        details: `a ajouté un membre au groupe "${groupData.name}"`,
        metadata: {
          memberId,
          memberCount: groupData.members.length + 1
        }
      });
      
      return { 
        ...groupData, 
        id: groupId, 
        members: [...groupData.members, memberId] 
      };
    } catch (error) {
      console.error('Error adding member to group:', error);
      throw error;
    }
  },
  
  async removeMemberFromGroup(groupId: string, memberId: string, updatedBy: string) {
    try {
      const groupRef = doc(db, COLLECTION_NAME, groupId);
      const groupDoc = await getDoc(groupRef);
      
      if (!groupDoc.exists()) {
        throw new Error('Groupe introuvable');
      }
      
      const groupData = groupDoc.data() as TeamGroup;
      
      // Vérifier si le membre est dans le groupe
      if (!groupData.members.includes(memberId)) {
        return groupData;
      }
      
      // Supprimer le membre du groupe
      const updatedMembers = groupData.members.filter(id => id !== memberId);
      
      await updateDoc(groupRef, {
        members: updatedMembers,
        updatedAt: Timestamp.now()
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'user',
        action: 'update',
        userId: updatedBy,
        userName: 'Administrateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: groupId,
        targetName: groupData.name,
        details: `a retiré un membre du groupe "${groupData.name}"`,
        metadata: {
          memberId,
          memberCount: updatedMembers.length
        }
      });
      
      return { 
        ...groupData, 
        id: groupId, 
        members: updatedMembers
      };
    } catch (error) {
      console.error('Error removing member from group:', error);
      throw error;
    }
  },

  async getUserGroups(userId: string): Promise<TeamGroup[]> {
    try {
      // 1. D'abord, trouver le membre lié à l'utilisateur
      const membersRef = collection(db, 'teamMembers');
      const memberQuery = query(membersRef, where('linkedUserId', '==', userId));
      const memberSnapshot = await getDocs(memberQuery);
      
      if (memberSnapshot.empty) {
        return [];
      }

      const memberId = memberSnapshot.docs[0].id;

      // 2. Trouver tous les groupes où ce membre est présent
      const groupsRef = collection(db, COLLECTION_NAME);
      const groupsQuery = query(groupsRef, where('members', 'array-contains', memberId));
      const groupsSnapshot = await getDocs(groupsQuery);

      return groupsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TeamGroup[];
    } catch (error) {
      console.error('Error getting user groups:', error);
      throw error;
    }
  }
};

export default teamGroupService;