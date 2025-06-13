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
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 rounded-xl shadow-xl overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-inner">
              <UserPlus className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Inviter dans l'équipe</h2>
              <p className="text-blue-100 text-sm sm:text-base">Invitez de nouveaux membres à rejoindre votre équipe</p>
            </div>
          </div>
        </div>
      </div>

      {/* Formulaire d'invitation */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Nouvelle invitation</h3>
              <p className="text-gray-600 dark:text-gray-400">Créez une invitation pour un nouveau membre</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Adresse email
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input
                type="email"
                id="email"
                required
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="block w-full pl-12 pr-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-500"
                placeholder="exemple@email.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="role" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Rôle
            </label>
            <div className="relative group">
              <select
                id="role"
                value={formData.role}
                onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as UserRole }))}
                className="block w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-500 appearance-none"
              >
                <option value="viewer">Viewer</option>
                <option value="developer">Developer</option>
                <option value="team_lead">Team Lead</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                <div className="w-4 h-4 border-2 border-gray-300 dark:border-gray-500 border-t-transparent rounded-sm rotate-45 group-focus-within:border-blue-500 transition-colors"></div>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="message" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Message personnalisé (optionnel)
            </label>
            <textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              rows={3}
              className="block w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all duration-200 hover:border-gray-300 dark:hover:border-gray-500"
              placeholder="Ajoutez un message personnel à l'invitation..."
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-3 px-6 py-3 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
            >
              <Send className="w-5 h-5" />
              {loading ? 'Envoi en cours...' : "Envoyer l'invitation"}
            </button>
          </div>
        </form>
      </div>

      {/* Liste des invitations en attente */}
      {pendingInvitations.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center shadow-lg">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Invitations en attente ({pendingInvitations.length})
                </h3>
                <p className="text-gray-600 dark:text-gray-400">Gérez les invitations envoyées</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {pendingInvitations.map((invitation, index) => (
              <div
                key={invitation.id}
                className="flex items-center justify-between p-5 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-600 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-semibold text-gray-900 dark:text-white text-lg">
                        {invitation.invitedEmail}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                        invitation.role === 'admin' ? 'bg-gradient-to-r from-red-500 to-red-600 text-white' :
                        invitation.role === 'manager' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' :
                        invitation.role === 'team_lead' ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' :
                        invitation.role === 'developer' ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white' :
                        'bg-gradient-to-r from-gray-500 to-gray-600 text-white'
                      }`}>
                        {invitation.role.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        <Clock className="w-4 h-4" />
                        <span>Expire le {new Date(invitation.expiresAt).toLocaleDateString()}</span>
                      </div>
                      <div className="w-1 h-1 bg-gray-400 dark:bg-gray-500 rounded-full"></div>
                      <span>Envoyée le {new Date(invitation.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleResend(invitation)}
                    disabled={loading}
                    className="p-3 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all duration-200 hover:scale-110 disabled:opacity-50 group/btn"
                    title="Renvoyer l'invitation"
                  >
                    <RefreshCw className="w-5 h-5 group-hover/btn:rotate-180 transition-transform duration-300" />
                  </button>
                  <button
                    onClick={() => handleRevoke(invitation.id)}
                    disabled={loading}
                    className="p-3 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-all duration-200 hover:scale-110 disabled:opacity-50 group/btn"
                    title="Retirer de la liste"
                  >
                    <X className="w-5 h-5 group-hover/btn:rotate-90 transition-transform duration-300" />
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