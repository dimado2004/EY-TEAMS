import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { UserRole } from '../types/auth';

interface TeamInvitation {
  id: string;
  groupId: string;
  invitedEmail: string;
  invitedBy: string;
  role: UserRole;
  status: 'pending' | 'accepted' | 'expired';
  message?: string;
  invitationToken: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const invitationService = {
  async verifyInvitation(token: string, email: string): Promise<TeamInvitation> {
    try {
      // Rechercher l'invitation par token
      const invitationsQuery = query(
        collection(db, 'teamInvitations'),
        where('invitationToken', '==', token),
        where('invitedEmail', '==', email)
      );

      const snapshot = await getDocs(invitationsQuery);

      if (snapshot.empty) {
        throw new Error('Invitation non trouvée');
      }

      const invitation = {
        id: snapshot.docs[0].id,
        ...snapshot.docs[0].data(),
        expiresAt: snapshot.docs[0].data().expiresAt?.toDate(),
        createdAt: snapshot.docs[0].data().createdAt?.toDate(),
        updatedAt: snapshot.docs[0].data().updatedAt?.toDate()
      } as TeamInvitation;

      if (invitation.status === 'expired' || invitation.expiresAt < new Date()) {
        throw new Error('Cette invitation a expiré');
      }

      if (invitation.status === 'accepted') {
        throw new Error('Cette invitation a déjà été utilisée');
      }

      return invitation;
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'invitation:', error);
      throw error;
    }
  }
}; 