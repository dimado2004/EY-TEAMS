import React, { useState, useEffect } from 'react';
import { Shield, Plus, Save, X, Trash2, RotateCcw, AlertTriangle } from 'lucide-react';
import { doc, getDoc, setDoc, collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { ROLE_PERMISSIONS } from '../../types/auth';
import type { UserRole, Permission } from '../../types/auth';
import toast, { Toaster } from 'react-hot-toast';
import { toastConfig } from '../../config/toast';

// Liste des permissions par défaut avec leurs descriptions
const PERMISSION_DESCRIPTIONS: Record<Permission, string> = {
  manage_users: 'Gérer les utilisateurs',
  manage_roles: 'Gérer les rôles et permissions',
  manage_teams: 'Gérer les équipes',
  manage_projects: 'Gérer les projets',
  view_analytics: 'Voir les analyses',
  manage_settings: 'Gérer les paramètres',
  manage_billing: 'Gérer la facturation',
  manage_gamification: 'Gérer la gamification',
  manage_resources: 'Gérer les ressources',
  approve_timesheets: 'Approuver les feuilles de temps',
  manage_team_projects: 'Gérer les projets d\'équipe',
  assign_tasks: 'Assigner des tâches',
  view_team_analytics: 'Voir les analyses d\'équipe',
  manage_team_resources: 'Gérer les ressources d\'équipe',
  view_projects: 'Voir les projets',
  manage_tasks: 'Gérer les tâches',
  submit_timesheets: 'Soumettre des feuilles de temps',
  view_personal_analytics: 'Voir ses analyses personnelles',
  view_feedback: 'Voir les retours',
  submit_feedback: 'Soumettre des retours',
  view_gamification: 'Voir la gamification'
};

// Ordre fixe des rôles
const ROLE_ORDER: UserRole[] = ['superadmin', 'admin', 'manager', 'team_lead', 'developer', 'viewer'];

// Ordre fixe des permissions
const PERMISSION_ORDER: Permission[] = [
  'manage_users',
  'manage_roles',
  'manage_teams',
  'manage_projects',
  'view_analytics',
  'manage_settings',
  'manage_billing',
  'manage_gamification',
  'manage_resources',
  'approve_timesheets',
  'manage_team_projects',
  'assign_tasks',
  'view_team_analytics',
  'manage_team_resources',
  'view_projects',
  'manage_tasks',
  'submit_timesheets',
  'view_personal_analytics',
  'view_feedback',
  'submit_feedback',
  'view_gamification'
];

const RolePermissionsManager: React.FC = () => {
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, Permission[]>>(ROLE_PERMISSIONS);
  const [permissionDescriptions, setPermissionDescriptions] = useState<Record<Permission, string>>(PERMISSION_DESCRIPTIONS);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [showAddPermission, setShowAddPermission] = useState(false);
  const [permissionToDelete, setPermissionToDelete] = useState<Permission | null>(null);
  const [newPermission, setNewPermission] = useState({ key: '', description: '' });

  useEffect(() => {
    const loadInitialData = async () => {
      setInitialLoading(true);
      try {
        let loadedPermDescs = { ...PERMISSION_DESCRIPTIONS };
        const permDescRef = doc(db, 'settings', 'permissions');
        const permDescSnap = await getDoc(permDescRef);
        if (permDescSnap.exists() && permDescSnap.data().descriptions) {
          loadedPermDescs = permDescSnap.data().descriptions;
          setPermissionDescriptions(loadedPermDescs);
        } else {
          // Optionnel: Sauvegarder les descriptions par défaut si elles n'existent pas
          // await setDoc(permDescRef, { descriptions: PERMISSION_DESCRIPTIONS }, { merge: true });
        }

        let loadedRolePerms = { ...ROLE_PERMISSIONS };
        const rolePermRef = doc(db, 'settings', 'rolePermissions');
        const rolePermSnap = await getDoc(rolePermRef);
        if (rolePermSnap.exists()) {
          loadedRolePerms = rolePermSnap.data() as Record<UserRole, Permission[]>;
        } else {
          // Optionnel: Sauvegarder les rolePermissions par défaut si elles n'existent pas
          // await setDoc(rolePermRef, ROLE_PERMISSIONS, { merge: true });
        }
        
        // Synchroniser les permissions du superadmin
        const allDefinedPermissions = Object.keys(loadedPermDescs) as Permission[];
        const finalRolePerms = { ...loadedRolePerms };
        
        // Assurer que chaque rôle défini dans ROLE_PERMISSIONS existe dans finalRolePerms
        (Object.keys(ROLE_PERMISSIONS) as UserRole[]).forEach(staticRole => {
          if (!finalRolePerms[staticRole]) {
            finalRolePerms[staticRole] = ROLE_PERMISSIONS[staticRole];
          }
        });

        finalRolePerms.superadmin = [...new Set([...(finalRolePerms.superadmin || []), ...allDefinedPermissions])];

        setRolePermissions(finalRolePerms);

      } catch (error) {
        console.error("Erreur lors du chargement des données initiales:", error);
        toast.error("Erreur lors du chargement des configurations de permissions.");
        // Les états sont déjà initialisés avec les valeurs statiques par défaut
      } finally {
        setInitialLoading(false);
      }
    };
    loadInitialData();
  }, []);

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
      const usersToUpdate: { userId: string; role: UserRole; newPermissions: Permission[] }[] = [];
      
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
      
      toast.success(
        usersToUpdate.length > 0
          ? `✨ Permissions mises à jour pour ${usersToUpdate.length} utilisateur(s)`
          : '✨ Permissions des rôles mises à jour'
      );
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des permissions:', error);
      toast.error(
        error instanceof Error 
          ? `❌ Erreur : ${error.message}`
          : '❌ Une erreur est survenue lors de la mise à jour des permissions'
      );
    } finally {
      setLoading(false);
    }
  };

  const togglePermissionForRole = (role: UserRole, permission: Permission) => {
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
        id: 'reset-permissions',
      });

      // 1. Réinitialiser l'état local avec les permissions par défaut
      const defaultRolePermissions = { ...ROLE_PERMISSIONS };
      defaultRolePermissions.superadmin = Object.keys(PERMISSION_DESCRIPTIONS) as Permission[];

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
          id: 'reset-permissions',
        }
      );
    } finally {
      setIsResetting(false);
    }
  };

  const handleAddPermission = async () => {
    if (!newPermission.key || !newPermission.description) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    const permissionKey = newPermission.key.toLowerCase().replace(/\s+/g, '_') as Permission;

    if (permissionDescriptions[permissionKey]) {
      toast.error('Cette permission existe déjà');
      return;
    }

    try {
      setLoading(true);

      const newDescriptions = {
        ...permissionDescriptions,
        [permissionKey]: newPermission.description
      };

      // Mettre à jour le document des descriptions de permissions
      const settingsRef = doc(db, 'settings', 'permissions');
      await setDoc(settingsRef, { descriptions: newDescriptions }, { merge: true });

      // Mettre à jour l'état local des descriptions
      setPermissionDescriptions(newDescriptions);

      // Ajouter la nouvelle permission au rôle superadmin dans l'état local rolePermissions
      setRolePermissions(currentRolePerms => {
        const updatedSuperAdminPerms = [...new Set([...(currentRolePerms.superadmin || []), permissionKey])];
        return {
          ...currentRolePerms,
          superadmin: updatedSuperAdminPerms
        };
      });
      
      setHasChanges(true); // Indiquer que rolePermissions a changé et doit être sauvegardé

      // Réinitialiser le formulaire
      setNewPermission({ key: '', description: '' });
      setShowAddPermission(false);
      
      toast.success('✨ Permission ajoutée avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la permission:', error);
      toast.error(
        error instanceof Error 
          ? `❌ Erreur : ${error.message}`
          : '❌ Une erreur est survenue lors de l\'ajout de la permission'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePermission = async (permission: Permission) => {
    // Vérifier si la permission est utilisée dans les permissions par défaut
    if (Object.values(ROLE_PERMISSIONS).some(perms => perms.includes(permission))) {
      toast.error('Cette permission est utilisée par défaut et ne peut pas être supprimée');
      return;
    }

    try {
      setLoading(true);

      // 1. Supprimer la permission des descriptions
      const { [permission]: _removedPermission, ...remainingDescriptions } = permissionDescriptions;

      // 2. Mettre à jour le document des descriptions de permissions
      const settingsRef = doc(db, 'settings', 'permissions');
      await setDoc(settingsRef, {
        descriptions: remainingDescriptions
      });

      // 3. Supprimer la permission de tous les rôles
      const updatedRolePermissions = { ...rolePermissions };
      Object.keys(updatedRolePermissions).forEach(role => {
        if (role !== 'superadmin') {
          updatedRolePermissions[role as UserRole] = updatedRolePermissions[role as UserRole].filter(
            p => p !== permission
          );
        }
      });

      // 4. Mettre à jour le document des permissions des rôles
      const rolePermissionsRef = doc(db, 'settings', 'rolePermissions');
      await setDoc(rolePermissionsRef, updatedRolePermissions);

      // 5. Mettre à jour les permissions de tous les utilisateurs affectés
      const usersQuery = query(
        collection(db, 'users'),
        where('permissions', 'array-contains', permission)
      );
      const userSnapshots = await getDocs(usersQuery);
      
      if (!userSnapshots.empty) {
        const batch = writeBatch(db);
        
        userSnapshots.forEach(userDoc => {
          const userData = userDoc.data();
          const updatedPermissions = userData.permissions.filter((p: string) => p !== permission);
          batch.update(doc(db, 'users', userDoc.id), {
            permissions: updatedPermissions,
            updatedAt: new Date().toISOString()
          });
        });

        await batch.commit();
      }

      // 6. Mettre à jour les états locaux
      setPermissionDescriptions(remainingDescriptions as Record<Permission, string>);
      setRolePermissions(updatedRolePermissions);
      setPermissionToDelete(null);
      
      toast.success('✨ Permission supprimée avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression de la permission:', error);
      toast.error(
        error instanceof Error 
          ? `❌ Erreur : ${error.message}`
          : '❌ Une erreur est survenue lors de la suppression de la permission'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Toaster />
      
      {/* En-tête */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <Shield className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Permissions et Rôles</h2>
              <p className="text-gray-600 dark:text-gray-400">Gérez les permissions associées à chaque rôle</p>
            </div>
          </div>
        </div>
      </div>

      {/* Liste des permissions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Permissions disponibles</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Gérez les permissions de votre application</p>
              </div>
            </div>
            <button
              onClick={() => setShowAddPermission(true)}
              className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Ajouter une permission
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(permissionDescriptions).map(([permission, description]) => (
              <div
                key={permission}
                className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                        <Shield className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                      </div>
                      <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                        {permission}
                      </h4>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {description}
                    </p>
                  </div>
                  {!Object.values(ROLE_PERMISSIONS).some(perms => perms.includes(permission as Permission)) && (
                    <button
                      onClick={() => setPermissionToDelete(permission as Permission)}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                      title="Supprimer cette permission"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Matrice des rôles et permissions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Matrice des rôles et permissions</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Configurez les permissions pour chaque rôle</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowResetConfirmModal(true)}
                disabled={loading || isResetting}
                className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                {isResetting ? 'Réinitialisation...' : 'Réinitialiser'}
              </button>
              {hasChanges && (
                <button
                  onClick={handleSaveChanges}
                  disabled={loading || isResetting}
                  className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {loading ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              )}
            </div>
          </div>

          {/* Tableau des permissions */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="sticky left-0 z-10 px-4 py-3 bg-gray-50 dark:bg-gray-700/50 text-left text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider w-60 min-w-[240px] border-r border-gray-200 dark:border-gray-600">
                    Permission
                  </th>
                  {ROLE_ORDER.map((role) => (
                    <th
                      key={role}
                      className="px-4 py-3 bg-gray-50 dark:bg-gray-700/50 text-center text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider w-40 min-w-[160px]"
                    >
                      <div className="flex items-center justify-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          role === 'superadmin' ? 'bg-purple-500' :
                          role === 'admin' ? 'bg-red-500' :
                          role === 'manager' ? 'bg-blue-500' :
                          role === 'team_lead' ? 'bg-green-500' :
                          role === 'developer' ? 'bg-yellow-500' :
                          'bg-gray-500'
                        }`}></div>
                        {role.replace('_', ' ')}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {PERMISSION_ORDER.filter(permission => permissionDescriptions[permission]).map((permission) => (
                  <tr 
                    key={permission}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                  >
                    <td className="sticky left-0 z-10 px-4 py-3 whitespace-nowrap bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/30 border-r border-gray-200 dark:border-gray-600">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                          <Shield className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {permission}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {permissionDescriptions[permission]}
                          </div>
                        </div>
                      </div>
                    </td>
                    {ROLE_ORDER.map((role) => (
                      <td key={role} className="px-4 py-3 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={role === 'superadmin' || rolePermissions[role]?.includes(permission)}
                            onChange={() => togglePermissionForRole(role, permission)}
                            className="rounded border-gray-300 dark:border-gray-600 text-purple-600 focus:ring-purple-500 focus:ring-offset-0 dark:bg-gray-700 dark:focus:ring-offset-gray-800 transition-colors h-5 w-5"
                            disabled={role === 'superadmin'}
                          />
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal de confirmation de réinitialisation */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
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

      {/* Modal d'ajout de permission */}
      {showAddPermission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <Plus className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Ajouter une permission
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Créez une nouvelle permission pour votre application
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddPermission(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label htmlFor="permissionKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Clé de la permission
                  </label>
                  <input
                    type="text"
                    id="permissionKey"
                    value={newPermission.key}
                    onChange={(e) => setNewPermission(prev => ({ ...prev, key: e.target.value }))}
                    className="block w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                    placeholder="ex: manage_something"
                  />
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    La clé doit être unique et en minuscules avec des underscores
                  </p>
                </div>

                <div>
                  <label htmlFor="permissionDescription" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    id="permissionDescription"
                    value={newPermission.description}
                    onChange={(e) => setNewPermission(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="block w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 resize-none"
                    placeholder="Décrivez ce que cette permission permet de faire..."
                  />
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Une description claire et concise de ce que cette permission permet
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/30 rounded-b-lg">
              <button
                onClick={() => setShowAddPermission(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                Annuler
              </button>
              <button
                onClick={handleAddPermission}
                disabled={loading || !newPermission.key || !newPermission.description}
                className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                {loading ? 'Ajout...' : 'Ajouter la permission'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation de suppression */}
      {permissionToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Supprimer la permission
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Cette action est irréversible
                  </p>
                </div>
              </div>

              <p className="text-gray-700 dark:text-gray-300">
                Êtes-vous sûr de vouloir supprimer la permission "{permissionToDelete}" ?
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/30 rounded-b-lg">
              <button
                onClick={() => setPermissionToDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                Annuler
              </button>
              <button
                onClick={() => handleDeletePermission(permissionToDelete)}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
              >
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