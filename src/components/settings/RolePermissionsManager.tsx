import React, { useState, useEffect } from 'react';
import { Shield, Plus, Save, X, Trash2, RotateCcw, AlertTriangle } from 'lucide-react';
import { doc, updateDoc, getDoc, setDoc, collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { ROLE_PERMISSIONS } from '../../types/auth';
import type { UserRole } from '../../types/auth';
import toast, { Toaster } from 'react-hot-toast';
import { toastConfig } from '../../config/toast';

interface Permission {
  name: string;
  description: string;
}

const DEFAULT_PERMISSIONS: Permission[] = [
  { name: 'manage_users', description: 'Gérer les utilisateurs' },
  { name: 'manage_roles', description: 'Gérer les rôles et permissions' },
  { name: 'manage_teams', description: 'Gérer les équipes' },
  { name: 'manage_projects', description: 'Gérer les projets' },
  { name: 'view_analytics', description: 'Voir les analyses' },
  { name: 'manage_settings', description: 'Gérer les paramètres' },
  { name: 'manage_billing', description: 'Gérer la facturation' },
  { name: 'manage_gamification', description: 'Gérer la gamification' },
  { name: 'manage_resources', description: 'Gérer les ressources' },
  { name: 'approve_timesheets', description: 'Approuver les feuilles de temps' },
  { name: 'manage_team_projects', description: 'Gérer les projets d\'équipe' },
  { name: 'assign_tasks', description: 'Assigner des tâches' },
  { name: 'view_team_analytics', description: 'Voir les analyses d\'équipe' },
  { name: 'manage_team_resources', description: 'Gérer les ressources d\'équipe' },
  { name: 'manage_tasks', description: 'Gérer les tâches' },
  { name: 'submit_timesheets', description: 'Soumettre des feuilles de temps' },
  { name: 'view_personal_analytics', description: 'Voir ses analyses personnelles' },
  { name: 'view_feedback', description: 'Voir les retours' },
  { name: 'submit_feedback', description: 'Soumettre des retours' },
  { name: 'view_gamification', description: 'Voir la gamification' }
];

const RolePermissionsManager: React.FC = () => {
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, string[]>>(() => {
    // S'assurer que le superadmin a toutes les permissions dès l'initialisation
    const initialPermissions = Object.entries(ROLE_PERMISSIONS).reduce((acc, [role, perms]) => ({
      ...acc,
      [role]: [...perms]
    }), {} as Record<UserRole, string[]>);

    // Ajouter toutes les permissions au superadmin
    const allPermissions = DEFAULT_PERMISSIONS.map(p => p.name);
    initialPermissions.superadmin = allPermissions;

    return initialPermissions;
  });
  const [newPermission, setNewPermission] = useState<Permission>({ name: '', description: '' });
  const [permissions, setPermissions] = useState<Permission[]>(DEFAULT_PERMISSIONS);
  const [showAddPermission, setShowAddPermission] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [permissionToDelete, setPermissionToDelete] = useState<string | null>(null);

  useEffect(() => {
    loadCustomPermissions();
  }, []);

  const loadCustomPermissions = async () => {
    try {
      const customPermissionsDoc = await getDoc(doc(db, 'settings', 'permissions'));
      if (customPermissionsDoc.exists()) {
        const customPermissions = customPermissionsDoc.data().permissions as Permission[];
        const newPermissions = [...DEFAULT_PERMISSIONS, ...customPermissions];
        setPermissions(newPermissions);
        
        // Mettre à jour les permissions du superadmin avec toutes les permissions disponibles
        setRolePermissions(prev => ({
          ...prev,
          superadmin: newPermissions.map(p => p.name)
        }));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des permissions personnalisées:', error);
    }
  };

  const handleAddPermission = async () => {
    if (!newPermission.name || !newPermission.description) return;

    try {
      setLoading(true);
      const permissionsRef = doc(db, 'settings', 'permissions');
      const permissionsDoc = await getDoc(permissionsRef);
      
      const updatedPermissions = [...permissions, newPermission];
      
      if (permissionsDoc.exists()) {
        await updateDoc(permissionsRef, {
          permissions: updatedPermissions
        });
      } else {
        await setDoc(permissionsRef, {
          permissions: updatedPermissions
        });
      }

      setPermissions(updatedPermissions);
      
      // Ajouter automatiquement la nouvelle permission au superadmin
      setRolePermissions(prev => ({
        ...prev,
        superadmin: [...prev.superadmin, newPermission.name]
      }));

      setNewPermission({ name: '', description: '' });
      setShowAddPermission(false);
      setHasChanges(true);
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la permission:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePermission = async (permissionName: string) => {
    try {
      setLoading(true);
      const updatedPermissions = permissions.filter(p => p.name !== permissionName);
      
      await updateDoc(doc(db, 'settings', 'permissions'), {
        permissions: updatedPermissions
      });

      setPermissions(updatedPermissions);
      
      // Mettre à jour les rôles qui utilisent cette permission
      const updatedRolePermissions = { ...rolePermissions };
      Object.keys(updatedRolePermissions).forEach(role => {
        updatedRolePermissions[role as UserRole] = updatedRolePermissions[role as UserRole]
          .filter(p => p !== permissionName);
      });
      setRolePermissions(updatedRolePermissions);
      
      await updateDoc(doc(db, 'settings', 'rolePermissions'), {
        permissions: updatedRolePermissions
      });

      setPermissionToDelete(null);
      toast.success('✨ Permission supprimée avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression de la permission:', error);
      toast.error('❌ Erreur lors de la suppression de la permission');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveChanges = async () => {
    try {
      setLoading(true);

      // 1. Sauvegarder les nouvelles permissions des rôles
      const rolePermissionsRef = doc(db, 'settings', 'rolePermissions');
      const rolePermissionsData = Object.entries(rolePermissions).reduce((acc, [role, permissions]) => ({
        ...acc,
        [role]: permissions
      }), {});

      await setDoc(rolePermissionsRef, rolePermissionsData, { merge: true });

      // 2. Récupérer tous les utilisateurs qui doivent être mis à jour
      const usersToUpdate: { userId: string; role: UserRole; newPermissions: string[] }[] = [];
      
      // Pour chaque rôle qui a des permissions différentes des permissions par défaut
      for (const [role, permissions] of Object.entries(rolePermissions)) {
        const defaultPerms = ROLE_PERMISSIONS[role as UserRole];
        if (JSON.stringify([...permissions].sort()) !== JSON.stringify([...defaultPerms].sort())) {
          // Récupérer tous les utilisateurs avec ce rôle
          const usersQuery = query(
            collection(db, 'users'),
            where('role', '==', role)
          );
          const userSnapshots = await getDocs(usersQuery);
          
          userSnapshots.forEach(userDoc => {
            usersToUpdate.push({
              userId: userDoc.id,
              role: role as UserRole,
              newPermissions: permissions
            });
          });
        }
      }

      // 3. Mettre à jour les permissions de tous les utilisateurs affectés
      if (usersToUpdate.length > 0) {
        const batch = writeBatch(db);
        
        usersToUpdate.forEach(({ userId, newPermissions }) => {
          const userRef = doc(db, 'users', userId);
          batch.update(userRef, {
            permissions: newPermissions,
            updatedAt: new Date().toISOString()
          });
        });

        await batch.commit();
      }

      setHasChanges(false);
      
      // Afficher un toast de succès avec le nombre d'utilisateurs mis à jour
      toast.success(
        usersToUpdate.length > 0
          ? `✨ Permissions mises à jour pour ${usersToUpdate.length} utilisateur(s)`
          : '✨ Permissions des rôles mises à jour',
        toastConfig.success
      );
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des permissions:', error);
      toast.error(
        error instanceof Error 
          ? `❌ Erreur : ${error.message}`
          : '❌ Une erreur est survenue lors de la mise à jour des permissions',
        toastConfig.error
      );
    } finally {
      setLoading(false);
    }
  };

  const togglePermissionForRole = (role: UserRole, permission: string) => {
    // Ne rien faire si c'est le superadmin
    if (role === 'superadmin') return;

    const updatedPermissions = { ...rolePermissions };
    if (updatedPermissions[role].includes(permission)) {
      updatedPermissions[role] = updatedPermissions[role].filter(p => p !== permission);
    } else {
      updatedPermissions[role] = [...updatedPermissions[role], permission];
    }
    setRolePermissions(updatedPermissions);
    setHasChanges(true);
  };

  const handleResetPermissions = async () => {
    try {
      setIsResetting(true);
      toast.loading('🔄 Réinitialisation des permissions en cours...', {
        ...toastConfig.loading,
        id: 'reset-permissions',
      });

      // 1. Réinitialiser l'état local avec toutes les permissions pour superadmin
      const defaultRolePermissions = Object.entries(ROLE_PERMISSIONS).reduce((acc, [role, perms]) => ({
        ...acc,
        [role]: [...perms]
      }), {} as Record<UserRole, string[]>);

      // S'assurer que le superadmin a toutes les permissions
      defaultRolePermissions.superadmin = permissions.map(p => p.name);

      // 2. Sauvegarder les permissions par défaut dans Firestore
      await setDoc(doc(db, 'settings', 'rolePermissions'), defaultRolePermissions);

      // 3. Récupérer tous les utilisateurs
      const usersSnapshot = await getDocs(collection(db, 'users'));
      
      // 4. Mettre à jour les permissions de tous les utilisateurs
      const batch = writeBatch(db);
      let userCount = 0;

      usersSnapshot.forEach(userDoc => {
        const userData = userDoc.data();
        const userRole = userData.role as UserRole;
        
        if (userRole && ROLE_PERMISSIONS[userRole]) {
          batch.update(doc(db, 'users', userDoc.id), {
            permissions: [...ROLE_PERMISSIONS[userRole]],
            updatedAt: new Date().toISOString()
          });
          userCount++;
        }
      });

      // Commit le batch
      await batch.commit();

      // 5. Mettre à jour l'état local
      setRolePermissions(defaultRolePermissions);
      setHasChanges(false);
      setShowResetConfirmModal(false);

      toast.success(
        `✨ Réinitialisation réussie ! ${userCount} utilisateur(s) mis à jour`,
        {
          ...toastConfig.success,
          id: 'reset-permissions',
        }
      );
    } catch (error) {
      console.error('Erreur lors de la réinitialisation des permissions:', error);
      toast.error(
        error instanceof Error 
          ? `❌ Erreur lors de la réinitialisation : ${error.message}`
          : '❌ Une erreur est survenue lors de la réinitialisation des permissions',
        {
          ...toastConfig.error,
          id: 'reset-permissions',
        }
      );
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Toaster />
      {/* En-tête */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Permissions et Rôles</h2>
            <p className="text-purple-100">Gérez les permissions associées à chaque rôle</p>
          </div>
        </div>
      </div>

      {/* Liste des permissions */}
      <div className="bg-white rounded-lg shadow-md dark:bg-gray-800 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Permissions disponibles
          </h3>
          <button
            onClick={() => setShowAddPermission(true)}
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
          >
            <Plus className="w-4 h-4" />
            Ajouter une permission
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {permissions.map((permission) => (
            <div
              key={permission.name}
              className="p-4 bg-gray-50 rounded-lg dark:bg-gray-700/30"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {permission.name}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {permission.description}
                  </p>
                </div>
                {!DEFAULT_PERMISSIONS.find(p => p.name === permission.name) && (
                  <button
                    onClick={() => setPermissionToDelete(permission.name)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Matrice des rôles et permissions */}
      <div className="bg-white rounded-lg shadow-md dark:bg-gray-800 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Matrice des rôles et permissions
          </h3>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowResetConfirmModal(true)}
              disabled={loading || isResetting}
              className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              {isResetting ? 'Réinitialisation...' : 'Réinitialiser les permissions'}
            </button>
            {hasChanges && (
              <button
                onClick={handleSaveChanges}
                disabled={loading || isResetting}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead>
              <tr>
                <th className="px-6 py-3 bg-gray-50 dark:bg-gray-700/50 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Permission
                </th>
                {Object.keys(rolePermissions).map((role) => (
                  <th
                    key={role}
                    className="px-6 py-3 bg-gray-50 dark:bg-gray-700/50 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                  >
                    {role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {permissions.map((permission) => (
                <tr key={permission.name}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {permission.name}
                  </td>
                  {Object.entries(rolePermissions).map(([role, permissions]) => (
                    <td key={role} className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={role === 'superadmin' || permissions.includes(permission.name)}
                        onChange={() => togglePermissionForRole(role as UserRole, permission.name)}
                        className="rounded border-gray-300 text-purple-600 shadow-sm focus:border-purple-500 focus:ring-purple-500"
                        disabled={role === 'superadmin'} // Le superadmin a toujours toutes les permissions
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal d'ajout de permission */}
      {showAddPermission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md dark:bg-gray-800">
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Ajouter une permission
              </h2>
              <button
                onClick={() => setShowAddPermission(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleAddPermission(); }} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nom de la permission
                </label>
                <input
                  type="text"
                  value={newPermission.name}
                  onChange={(e) => setNewPermission({ ...newPermission, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={newPermission.description}
                  onChange={(e) => setNewPermission({ ...newPermission, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  required
                />
              </div>

              <div className="flex justify-end gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddPermission(false)}
                  className="px-4 py-2 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
                  disabled={loading}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2 disabled:opacity-50"
                  disabled={loading}
                >
                  <Save className="w-4 h-4" />
                  {loading ? 'Ajout...' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmation de réinitialisation */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Confirmer la réinitialisation
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Cette action est irréversible
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300">
                Vous êtes sur le point de réinitialiser toutes les permissions aux valeurs par défaut. Cette action :
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  Affectera tous les utilisateurs
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  Supprimera toutes les permissions personnalisées
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  Ne pourra pas être annulée
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/30 rounded-b-lg">
              <button
                onClick={() => setShowResetConfirmModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                disabled={isResetting}
              >
                Annuler
              </button>
              <button
                onClick={handleResetPermissions}
                disabled={isResetting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                {isResetting ? 'Réinitialisation...' : 'Réinitialiser les permissions'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation de suppression */}
      {permissionToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Confirmer la suppression
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Cette action est irréversible
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300">
                Vous êtes sur le point de supprimer la permission "{permissionToDelete}". Cette action :
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  Retirera cette permission de tous les rôles
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  Affectera tous les utilisateurs ayant cette permission
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  Ne pourra pas être annulée
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/30 rounded-b-lg">
              <button
                onClick={() => setPermissionToDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                onClick={() => handleDeletePermission(permissionToDelete)}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {loading ? 'Suppression...' : 'Supprimer la permission'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolePermissionsManager; 