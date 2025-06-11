import React, { useState, useEffect } from 'react';
import { Mail, UserPlus, Clock, RefreshCw, Send, X } from 'lucide-react';
import { doc, collection, addDoc, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import type { UserRole } from '../types/auth';
import { sendInvitationEmail } from '../services/brevoService';
import { teamGroupService } from '../services/teamGroupService';
import type { TeamGroup } from '../types/team';

// Étendre le type User pour inclure les propriétés manquantes
declare module '../contexts/AuthContext' {
  interface User {
    teamId?: string;
    teamName?: string;
    displayName: string | null;
  }
}

interface TeamInvitation {
  id: string;
  teamId: string;
  invitedEmail: string;
  invitedBy: string;
  role: UserRole;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  message?: string;
  invitationToken: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  revokedAt?: Date;
  revokedBy?: string;
}

const APP_URL = import.meta.env.VITE_APP_URL || window.location.origin;
const EXPIRATION_DAYS = 7;

const InviteTeam: React.FC = () => {
  const { currentUser, userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [pendingInvitations, setPendingInvitations] = useState<TeamInvitation[]>([]);
  const [userGroups, setUserGroups] = useState<TeamGroup[]>([]);
  const [formData, setFormData] = useState<{
    email: string;
    role: UserRole;
    message: string;
  }>({
    email: '',
    role: 'viewer',
    message: ''
  });

  // Charger les groupes de l'utilisateur
  useEffect(() => {
    const loadUserData = async () => {
      if (!userProfile?.uid) return;
      setIsLoadingData(true);
      try {
        // Charger directement les groupes de l'utilisateur
        const groups = await teamGroupService.getUserGroups(userProfile.uid);
        setUserGroups(groups);
        console.log('Groupes de l\'utilisateur:', groups);
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        toast.error('Erreur lors du chargement des données');
      } finally {
        setIsLoadingData(false);
      }
    };
    loadUserData();
  }, [userProfile?.uid]);

  // Charger les invitations en attente
  useEffect(() => {
    const loadPendingInvitations = async () => {
      if (userGroups.length === 0) return;
      const groupId = userGroups[0].id;
      const invitationsQuery = query(
        collection(db, 'teamInvitations'),
        where('groupId', '==', groupId),
        where('status', '==', 'pending')
      );

      const snapshot = await getDocs(invitationsQuery);
      const invitations = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          // Convertir les timestamps Firestore en dates JavaScript
          expiresAt: data.expiresAt?.toDate(),
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate(),
          revokedAt: data.revokedAt?.toDate()
        };
      }) as TeamInvitation[];

      setPendingInvitations(invitations);
    };

    loadPendingInvitations();
  }, [userGroups]);

  // Afficher un état de chargement
  if (isLoadingData) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  // Si l'utilisateur n'a pas de groupe, afficher le message
  if (userGroups.length === 0) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <UserPlus className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Pas d'équipe</h2>
          <p className="text-gray-600 mb-4">
            Vous devez être membre d'une équipe pour envoyer des invitations.
            Veuillez d'abord rejoindre ou créer une équipe.
          </p>
        </div>
      </div>
    );
  }

  console.log('Groupes du membre:', userGroups); // Pour le débogage

  const generateInvitationToken = () => {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Double vérification de l'appartenance à un groupe
      if (userGroups.length === 0) {
        toast.error('Vous devez être membre d\'une équipe pour envoyer des invitations');
        return;
      }

      const groupId = userGroups[0].id;
      const invitationToken = generateInvitationToken();
      const invitationLink = `${APP_URL}/signup?token=${invitationToken}&email=${encodeURIComponent(formData.email)}&role=${formData.role}`;

      // Créer l'invitation dans Firestore
      const invitationData = {
        groupId: groupId,
        invitedEmail: formData.email,
        invitedBy: currentUser?.uid,
        role: formData.role,
        status: 'pending',
        message: formData.message,
        invitationToken,
        expiresAt: new Date(Date.now() + EXPIRATION_DAYS * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Sauvegarder l'invitation dans Firestore
      const docRef = await addDoc(collection(db, 'teamInvitations'), invitationData);

      // Envoyer l'email
      await sendInvitationEmail({
        to: formData.email,
        teamName: userGroups[0].name || 'Votre équipe',
        inviterName: currentUser?.displayName || currentUser?.email || 'Un membre de l\'équipe',
        role: formData.role,
        message: formData.message || `Je vous invite à rejoindre le groupe "${userGroups[0].name}". ${userGroups[0].description || ''}`,
        invitationLink
      });

      // Ajouter l'invitation à l'état local
      const newInvitation: TeamInvitation = {
        id: docRef.id,
        teamId: groupId,
        invitedEmail: formData.email,
        invitedBy: currentUser?.uid || '',
        role: formData.role,
        status: 'pending',
        message: formData.message,
        invitationToken,
        expiresAt: new Date(Date.now() + EXPIRATION_DAYS * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      setPendingInvitations(prev => [...prev, newInvitation]);

      toast.success('Invitation envoyée avec succès !');
      setFormData({
        email: '',
        role: 'viewer',
        message: ''
      });
    } catch (error) {
      console.error('Detailed invitation error:', error);
      toast.error('Échec de l\'envoi de l\'invitation. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (invitation: TeamInvitation) => {
    try {
      setLoading(true);

      const newToken = generateInvitationToken();
      const now = new Date();
      const newExpiresAt = new Date(now.getTime() + EXPIRATION_DAYS * 24 * 60 * 60 * 1000);
      const invitationLink = `${APP_URL}/signup?token=${newToken}&email=${encodeURIComponent(invitation.invitedEmail)}&role=${invitation.role}`;

      // Mettre à jour l'invitation dans Firestore
      const invitationRef = doc(db, 'teamInvitations', invitation.id);
      await updateDoc(invitationRef, {
        invitationToken: newToken,
        expiresAt: newExpiresAt,
        updatedAt: now
      });

      // Renvoyer l'email via Brevo
      await sendInvitationEmail({
        to: invitation.invitedEmail,
        teamName: userGroups[0].name || 'Votre équipe',
        inviterName: currentUser?.displayName || currentUser?.email || 'Un membre de l\'équipe',
        invitationLink,
        role: invitation.role,
        message: invitation.message || `Je vous invite à rejoindre le groupe "${userGroups[0].name}". ${userGroups[0].description || ''}`
      });

      // Mettre à jour l'état local
      setPendingInvitations(prev =>
        prev.map(inv =>
          inv.id === invitation.id
            ? { ...inv, invitationToken: newToken, expiresAt: newExpiresAt, updatedAt: now }
            : inv
        )
      );

      toast.success('Invitation renvoyée avec succès');
    } catch (error) {
      console.error('Erreur lors du renvoi de l\'invitation:', error);
      toast.error('Une erreur est survenue lors du renvoi de l\'invitation');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (invitationId: string) => {
    try {
      setLoading(true);
      // Supprimer l'invitation de Firestore
      const invitationRef = doc(db, 'teamInvitations', invitationId);
      await updateDoc(invitationRef, {
        status: 'revoked',
        revokedAt: new Date(),
        revokedBy: currentUser?.uid
      });

      // Retirer l'invitation de la liste locale
      setPendingInvitations(prev => prev.filter(inv => inv.id !== invitationId));
      toast.success('Invitation révoquée avec succès');
    } catch (error) {
      console.error('Erreur lors de la révocation de l\'invitation:', error);
      toast.error('Une erreur est survenue lors de la révocation de l\'invitation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <UserPlus className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Inviter dans l'équipe</h2>
            <p className="text-blue-100">Invitez de nouveaux membres à rejoindre votre équipe</p>
          </div>
        </div>
      </div>

      {/* Formulaire d'invitation */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Nouvelle invitation
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Adresse email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="email"
                id="email"
                required
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="exemple@email.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Rôle
            </label>
            <select
              id="role"
              value={formData.role}
              onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as UserRole }))}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="viewer">Viewer</option>
              <option value="developer">Developer</option>
              <option value="team_lead">Team Lead</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Message personnalisé (optionnel)
            </label>
            <textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              rows={3}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              placeholder="Ajoutez un message personnel à l'invitation..."
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Envoi en cours...' : "Envoyer l'invitation"}
            </button>
          </div>
        </form>
      </div>

      {/* Liste des invitations en attente */}
      {pendingInvitations.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Invitations en attente ({pendingInvitations.length})
          </h3>

          <div className="space-y-4">
            {pendingInvitations.map(invitation => (
              <div
                key={invitation.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="font-medium text-gray-900 dark:text-white">
                      {invitation.invitedEmail}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Rôle : {invitation.role}
                  </div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Expire le {new Date(invitation.expiresAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleResend(invitation)}
                    disabled={loading}
                    className="p-2 text-blue-600 hover:text-blue-700 focus:outline-none disabled:opacity-50"
                    title="Renvoyer l'invitation"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleRevoke(invitation.id)}
                    disabled={loading}
                    className="p-2 text-red-600 hover:text-red-700 focus:outline-none disabled:opacity-50"
                    title="Retirer de la liste"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default InviteTeam;