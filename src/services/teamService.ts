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
  getDoc,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { TeamMember } from '../types/team';

const COLLECTION_NAME = 'teamMembers';
const DEFAULT_AVATAR = 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png';

export const teamService = {
  async createMember(data: Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      const memberData = {
        ...data,
        avatar: data.avatar || DEFAULT_AVATAR,
        groupIds: data.groupIds || [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), memberData);
      return { id: docRef.id, ...memberData };
    } catch (error) {
      console.error('Error creating team member:', error);
      throw error;
    }
  },

  async updateMember(id: string, data: Partial<TeamMember>) {
    try {
      const updateData = {
        ...data,
        avatar: data.avatar || DEFAULT_AVATAR,
        updatedAt: Timestamp.now()
      };

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);
      return { id, ...updateData };
    } catch (error) {
      console.error('Error updating team member:', error);
      throw error;
    }
  },

  async deleteMember(id: string) {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
      console.error('Error deleting team member:', error);
      throw error;
    }
  },

  async getAllMembers() {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        avatar: doc.data().avatar || DEFAULT_AVATAR
      })) as TeamMember[];
    } catch (error) {
      console.error('Error getting team members:', error);
      throw error;
    }
  },

  async searchMembers(searchTerm: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('name', '>=', searchTerm),
        where('name', '<=', searchTerm + '\uf8ff')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        avatar: doc.data().avatar || DEFAULT_AVATAR
      })) as TeamMember[];
    } catch (error) {
      console.error('Error searching team members:', error);
      throw error;
    }
  },
  
  async getMember(id: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Member not found');
      }
      
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        avatar: data.avatar || DEFAULT_AVATAR
      } as TeamMember;
    } catch (error) {
      console.error('Error getting team member:', error);
      throw error;
    }
  },
  
  // Obtenir les membres par équipe
  async getMembersByTeam(teamId: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('teamId', '==', teamId),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        avatar: doc.data().avatar || DEFAULT_AVATAR
      })) as TeamMember[];
    } catch (error) {
      console.error('Error getting team members by team:', error);
      throw error;
    }
  },
  
  // Obtenir les membres par groupe
  async getMembersByGroup(groupId: string) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('groupIds', 'array-contains', groupId)
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        avatar: doc.data().avatar || DEFAULT_AVATAR
      })) as TeamMember[];
    } catch (error) {
      console.error('Error getting members by group:', error);
      throw error;
    }
  },

  async addMemberToGroup(memberId: string, groupId: string) {
    try {
      await updateDoc(doc(db, COLLECTION_NAME, memberId), {
        groupIds: arrayUnion(groupId),
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error adding member to group:', error);
      throw error;
    }
  },

  async removeMemberFromGroup(memberId: string, groupId: string) {
    try {
      await updateDoc(doc(db, COLLECTION_NAME, memberId), {
        groupIds: arrayRemove(groupId),
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error removing member from group:', error);
      throw error;
    }
  },

  async updateMemberGroups(memberId: string, groupIds: string[]) {
    try {
      await updateDoc(doc(db, COLLECTION_NAME, memberId), {
        groupIds,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating member groups:', error);
      throw error;
    }
  }
};