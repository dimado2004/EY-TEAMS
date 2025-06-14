import React, { useState, useEffect } from 'react';
import { 
  Shield, UserPlus, Edit2, Trash2, X, Save, Eye, EyeOff, Link2, Mail, Lock, Image, User
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore'; 
import { db } from '../../lib/firebase';
import { signUp, updateUserProfile as authServiceUpdateUserProfile } from '../../lib/auth'; 
import type { UserProfile, UserRole, Permission } from '../../types/auth';
import { ROLE_PERMISSIONS } from '../../types/auth'; 
import type { TeamMember } from '../../types/team';
import { teamService } from '../../services/teamService';
import LoadingState from '../LoadingState'; 
import ErrorState from '../ErrorState';
import RolePermissionsManager from './RolePermissionsManager';
import { Toaster } from 'react-hot-toast';
import { toastService } from '../../services/toastService';

const DEFAULT_AVATAR = 'https://eyone.net/wp-content/uploads/2023/10/logo.png';

type Tab = 'users' | 'permissions';

const UserManagement: React.FC = () => {
  const { userProfile } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [activeTab, setActiveTab] = useState<Tab>('users');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
    role: 'viewer' as UserRole,
    avatar: '',
    managerId: '',
    permissions: [] as Permission[]
  });

  const [selectedMemberId, setSelectedMemberId] = useState<string>('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersSnapshot, membersData] = await Promise.all([
        getDocs(collection(db, 'users')),
        teamService.getAllMembers()
      ]);
      
      const usersData = usersSnapshot.docs.map(doc => ({
        ...doc.data(),
        uid: doc.id
      })) as UserProfile[];
      
      setUsers(usersData);
      setTeamMembers(membersData);
      setError(null);
    } catch (err) {
      console.error('Erreur lors du chargement des données:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const getPotentialManagers = (role: UserRole) => {
    const roleHierarchy: { [key in UserRole]: UserRole[] } = {
      viewer: ['developer', 'team_lead', 'manager', 'admin', 'superadmin'],
      developer: ['team_lead', 'manager', 'admin', 'superadmin'],
      team_lead: ['manager', 'admin', 'superadmin'],
      manager: ['admin', 'superadmin'],
      admin: ['superadmin'],
      superadmin: []
    };

    return users.filter(user => 
      (roleHierarchy[role] || []).includes(user.role) && 
      user.uid !== selectedUser?.uid
    );
  };

  const validatePassword = (password: string) => {
    if (password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères';
    if (!/[A-Z]/.test(password)) return 'Le mot de passe doit contenir au moins une majuscule';
    if (!/[a-z]/.test(password)) return 'Le mot de passe doit contenir au moins une minuscule';
    if (!/[0-9]/.test(password)) return 'Le mot de passe doit contenir au moins un chiffre';
    if (!/[^A-Za-z0-9]/.test(password)) return 'Le mot de passe doit contenir au moins un caractère spécial';
    return '';
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    const passwordValidationError = validatePassword(formData.password);
    if (passwordValidationError) {
      setPasswordError(passwordValidationError);
      return;
    }

    try {
      setLoading(true);

      const newUserProfile = await signUp(
        formData.email,
        formData.password,
        formData.displayName,
        formData.role
      );
      
      const updates: Partial<UserProfile> = {
          managerId: formData.managerId || undefined,
          avatar: formData.avatar || DEFAULT_AVATAR,
          permissions: formData.permissions.length > 0 ? formData.permissions : undefined
      };

      if (Object.keys(updates).length > 0 || formData.permissions.length > 0) {
          await authServiceUpdateUserProfile(newUserProfile.uid, updates);
      }

      await loadData();
      setUsers(prev => [...prev, { ...newUserProfile, ...updates, uid: newUserProfile.uid }]);
      setShowAddModal(false);
      setFormData({ email: '', password: '', displayName: '', role: 'viewer', avatar: '', managerId: '', permissions: [] });
    } catch (err) {
      console.error('Erreur lors de l\'ajout de l\'utilisateur:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    const loadingToastId = toastService.loading('🔄 Mise à jour de l\'utilisateur...');

    try {
      setLoading(true);
      
      const updates: Partial<UserProfile> = {
        displayName: formData.displayName || undefined,
        role: formData.role,
        managerId: formData.managerId || undefined,
        avatar: formData.avatar || DEFAULT_AVATAR,
        permissions: formData.permissions,
      };

      const updatedUserProfile = await authServiceUpdateUserProfile(selectedUser.uid, updates);
      
      setUsers(prev => prev.map(user => 
        user.uid === selectedUser.uid ? { ...user, ...updatedUserProfile } : user
      ));
      
      setShowEditModal(false);
      setSelectedUser(null);
      setFormData({ email: '', password: '', displayName: '', role: 'viewer', avatar: '', managerId: '', permissions: [] });
      toastService.success('✨ Utilisateur mis à jour avec succès', loadingToastId);
    } catch (err) {
      console.error('Erreur lors de la mise à jour:', err);
      setError(err as Error);
      toastService.error('❌ Erreur lors de la mise à jour de l\'utilisateur', loadingToastId);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    const loadingToastId = toastService.loading('🔄 Suppression de l\'utilisateur...');

    try {
      setLoading(true);
      await deleteDoc(doc(db, 'users', userId));
      
      setUsers(prev => prev.filter(user => user.uid !== userId));
      setShowDeleteModal(false);
      toastService.success('✨ Utilisateur supprimé avec succès', loadingToastId);
    } catch (err) {
      console.error('Erreur lors de la suppression:', err);
      setError(err as Error);
      toastService.error('❌ Erreur lors de la suppression de l\'utilisateur', loadingToastId);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (user: UserProfile) => {
    setSelectedUser(user);
    setFormData({
      email: user.email,
      password: '',
      displayName: user.displayName || '',
      role: user.role,
      avatar: user.avatar || '',
      managerId: user.managerId || '',
      permissions: [...(ROLE_PERMISSIONS[user.role] as unknown as Permission[])]
    });
    setShowEditModal(true);
  };

  const handleLinkClick = (user: UserProfile) => {
    setSelectedUser(user);
    setSelectedMemberId(user.linkedMemberId || '');
    setShowLinkModal(true);
  };

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !selectedMemberId) return;

    try {
      setLoading(true);
      
      const updatedUserProfile = await authServiceUpdateUserProfile(selectedUser.uid, {
        linkedMemberId: selectedMemberId,
      });

      await teamService.updateMember(selectedMemberId, {
        linkedUserId: selectedUser.uid
      });

      setUsers(prev => prev.map(user => 
        user.uid === selectedUser.uid 
          ? { ...user, ...updatedUserProfile }
          : user
      ));

      setShowLinkModal(false);
      setSelectedUser(null);
      setSelectedMemberId('');
    } catch (err) {
      console.error('Erreur lors de la liaison:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Composant Modal pour l'ajout/édition d'utilisateur
  const UserModal = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      {/* MODIFIÉ: Ajout de max-h-[90vh] et overflow-y-auto à la div principale de la modale */}
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* En-tête avec gradient */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/10 rounded-lg">
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {isEdit ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur'}
                </h2>
                <p className="text-blue-100 mt-1">
                  {isEdit ? 'Modifier les informations de l\'utilisateur' : 'Créer un nouvel utilisateur'}
                </p>
              </div>
            </div>
            <button
              onClick={() => isEdit ? setShowEditModal(false) : setShowAddModal(false)}
              className="p-2 text-white/70 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Le formulaire est maintenant dans une div scrollable si nécessaire */}
        <form onSubmit={isEdit ? handleUpdateUser : handleAddUser} className="p-6 space-y-6">
          {!isEdit && (
            <>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all duration-200"
                      required={!isEdit}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all duration-200"
                      required={!isEdit}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-600 transition-all duration-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordError && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{passwordError}</p>
                  )}
                  <div className="mt-2 space-y-1 text-xs text-gray-500 dark:text-gray-400">
                    <p>Le mot de passe doit contenir :</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Au moins 8 caractères</li>
                      <li>Au moins une majuscule</li>
                      <li>Au moins une minuscule</li>
                      <li>Au moins un chiffre</li>
                      <li>Au moins un caractère spécial</li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom d'affichage
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rôle
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Shield className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  value={formData.role}
                  onChange={(e) => {
                    const newRole = e.target.value as UserRole;
                    setFormData(prev => ({ 
                      ...prev, 
                      role: newRole,
                      permissions: ROLE_PERMISSIONS[newRole] as Permission[]
                    }));
                  }}
                  className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all duration-200"
                  required
                >
                  {Object.keys(ROLE_PERMISSIONS).map((role) => (
                    <option key={role} value={role} className="capitalize">
                      {role.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formData.role !== 'superadmin' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Permissions spécifiques
                </label>
                <div className="grid grid-cols-2 gap-2 text-sm bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg">
                  {([
                    'manage_users', 'manage_roles', 'manage_teams', 'manage_projects',
                    'view_analytics', 'manage_settings', 'manage_billing', 'manage_gamification',
                    'manage_resources', 'approve_timesheets', 'view_gamification',
                    'manage_team_projects', 'assign_tasks', 'view_team_analytics',
                    'manage_team_resources', 'view_projects', 'manage_tasks',
                    'submit_timesheets', 'view_personal_analytics',
                    'view_feedback', 'submit_feedback'
                  ] as Permission[]).map(permission => (
                    <label key={permission} className="flex items-center space-x-2 text-gray-700 dark:text-gray-300">
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(permission)}
                        onChange={(e) => {
                          const isChecked = e.target.checked;
                          setFormData(prev => ({
                            ...prev,
                            permissions: isChecked
                              ? [...prev.permissions, permission]
                              : prev.permissions.filter(p => p !== permission)
                          }));
                        }}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-600 dark:border-gray-500"
                      />
                      <span className="capitalize">{permission.replace(/_/g, ' ')}</span>
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  Les permissions de base du rôle sélectionné sont automatiquement incluses.
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Supérieur hiérarchique
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  value={formData.managerId}
                  onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                  className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all duration-200"
                >
                  <option value="">Sélectionner un supérieur</option>
                  {getPotentialManagers(formData.role).map((manager) => (
                    <option key={manager.uid} value={manager.uid}>
                      {manager.displayName || manager.email} ({manager.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                URL de l'avatar
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Image className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="url"
                  value={formData.avatar}
                  onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                  className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all duration-200"
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => isEdit ? setShowEditModal(false) : setShowAddModal(false)}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100 transition-colors duration-200"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              disabled={loading}
            >
              <Save className="w-4 h-4" />
              {loading ? (isEdit ? 'Mise à jour...' : 'Ajout...') : (isEdit ? 'Mettre à jour' : 'Ajouter')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Modal de liaison utilisateur-membre
  const LinkModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-md dark:bg-gray-800">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Lier à un membre de l'équipe
          </h2>
          <button
            onClick={() => setShowLinkModal(false)}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleLinkSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Utilisateur
            </label>
            <input
              type="text"
              value={selectedUser?.displayName || selectedUser?.email || ''}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Membre de l'équipe
            </label>
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
              required
            >
              <option value="">Sélectionner un membre</option>
              {teamMembers
                .filter(member => !member.linkedUserId || member.linkedUserId === selectedUser?.uid)
                .map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.role})
                  </option>
                ))
              }
            </select>
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={() => setShowLinkModal(false)}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50"
              disabled={loading || !selectedMemberId}
            >
              <Link2 className="w-4 h-4" />
              {loading ? 'Liaison...' : 'Lier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Composant Modal pour la suppression d'utilisateur
  const DeleteModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-md dark:bg-gray-800">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Confirmer la suppression
          </h2>
          <button
            onClick={() => setShowDeleteModal(false)}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-gray-700 dark:text-gray-300">
            Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.
          </p>

          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={() => setShowDeleteModal(false)}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              onClick={() => selectedUser && handleDeleteUser(selectedUser.uid)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2 disabled:opacity-50"
              disabled={loading}
            >
              <Trash2 className="w-4 h-4" />
              {loading ? 'Suppression...' : 'Supprimer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Vérification de l'autorisation Super Admin
  if (!userProfile || userProfile.role !== 'superadmin') {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded dark:bg-red-900/20 dark:border-red-700">
        <p className="text-red-800 dark:text-red-300">Accès non autorisé. Seuls les Super Admins peuvent gérer les utilisateurs.</p>
      </div>
    );
  }

  if (loading && !users.length) {
    return <LoadingState message="Chargement des utilisateurs..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      <Toaster />
      {/* En-tête avec onglets */}
      <div className="bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 rounded-xl shadow-xl overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-inner">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Gestion des Utilisateurs</h2>
              <p className="text-indigo-100 text-sm sm:text-base">Gérez les utilisateurs, les rôles et les permissions</p>
            </div>
          </div>

          <div className="flex space-x-4 border-b border-white/20 mb-6">
            <button
              className={`px-4 py-2 text-sm font-medium transition-all duration-300 hover:scale-105 ${
                activeTab === 'users'
                  ? 'border-b-2 border-white text-white'
                  : 'text-indigo-200 hover:text-white'
              }`}
              onClick={() => setActiveTab('users')}
            >
              Utilisateurs
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium transition-all duration-300 hover:scale-105 ${
                activeTab === 'permissions'
                  ? 'border-b-2 border-white text-white'
                  : 'text-indigo-200 hover:text-white'
              }`}
              onClick={() => setActiveTab('permissions')}
            >
              Permissions et Rôles
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
              <div className="flex items-center gap-3 mb-3 text-indigo-100">
                <User className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Total Utilisateurs</span>
              </div>
              <div className="text-3xl font-bold text-white tracking-tight">{users.length}</div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
              <div className="flex items-center gap-3 mb-3 text-indigo-100">
                <Shield className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Administrateurs</span>
              </div>
              <div className="text-3xl font-bold text-white tracking-tight">
                {users.filter(u => u.role === 'admin' || u.role === 'superadmin').length}
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
              <div className="flex items-center gap-3 mb-3 text-indigo-100">
                <User className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Utilisateurs Actifs</span>
              </div>
              <div className="text-3xl font-bold text-white tracking-tight">
                {users.filter(u => u.isActive).length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu des onglets */}
      {activeTab === 'users' ? (
        <>
          {/* Liste des utilisateurs */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 sm:p-8">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Liste des utilisateurs</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Gérez les comptes utilisateurs et leurs permissions</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 hover:scale-105 shadow-lg"
                >
                  <UserPlus className="w-4 h-4" />
                  Ajouter un utilisateur
                </button>
              </div>

              <div className="space-y-4">
                {users.map((user) => {
                  const manager = users.find(u => u.uid === user.managerId);
                  const linkedMember = teamMembers.find(m => m.id === user.linkedMemberId);
                  
                  return (
                    <div
                      key={user.uid}
                      className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-600 hover:shadow-lg hover:scale-[1.01] transition-all duration-300 group"
                    >
                      <div className="flex items-center gap-6">
                        <div className="relative">
                          <img
                            src={user.avatar || DEFAULT_AVATAR}
                            alt={user.displayName || user.email}
                            className="w-14 h-14 rounded-2xl object-cover border-2 border-white dark:border-gray-600 shadow-lg group-hover:border-blue-400 transition-all duration-300"
                          />
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 border-2 border-white dark:border-gray-800 flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <h4 className="font-semibold text-gray-900 dark:text-white text-lg">
                              {user.displayName || user.email}
                            </h4>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium shadow-sm ${
                              user.role === 'superadmin' ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white' :
                              user.role === 'admin' ? 'bg-gradient-to-r from-red-500 to-red-600 text-white' :
                              user.role === 'manager' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' :
                              user.role === 'team_lead' ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' :
                              user.role === 'developer' ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white' :
                              'bg-gradient-to-r from-gray-500 to-gray-600 text-white'
                            }`}>
                              {user.role.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">{user.email}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                            {manager && (
                              <div className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                <span>Manager: {manager.displayName || manager.email}</span>
                              </div>
                            )}
                            {linkedMember && (
                              <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                                <Link2 className="w-3 h-3" />
                                <span>Lié à: {linkedMember.name}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleLinkClick(user)}
                          className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all duration-300 hover:scale-110 group/btn"
                          title="Lier à un membre"
                        >
                          <Link2 className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        </button>
                        <button
                          onClick={() => handleEditClick(user)}
                          className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all duration-300 hover:scale-110 group/btn"
                          title="Modifier"
                        >
                          <Edit2 className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        </button>
                        {user.role !== 'superadmin' && (
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setShowDeleteModal(true);
                            }}
                            className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-all duration-300 hover:scale-110 group/btn"
                            title="Supprimer"
                          >
                            <Trash2 className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Modals */}
          {showAddModal && <UserModal />}
          {showEditModal && <UserModal isEdit />}
          {showLinkModal && <LinkModal />}
          {showDeleteModal && <DeleteModal />}
        </>
      ) : (
        <RolePermissionsManager />
      )}
    </div>
  );
};

export default UserManagement;