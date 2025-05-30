import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, Search, Plus, Edit2, Trash2, ChevronLeft, UserCircle, Group as UserGroup, Image, AlertTriangle } from 'lucide-react';
import { teamGroupService } from '../services/teamGroupService';
import { teamService } from '../services/teamService';
import type { TeamGroup, TeamMember } from '../types/team';
import { useAuth } from '../contexts/AuthContext';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import CreateGroupModal from './team/modals/CreateGroupModal';
import EditGroupModal from './team/modals/EditGroupModal';
import { toast } from 'react-hot-toast';

// Default image to use if no photo is provided
const DEFAULT_GROUP_IMAGE = 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png';

const TeamGroupsManager: React.FC = () => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<TeamGroup[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editGroup, setEditGroup] = useState<TeamGroup | null>(null);
  const [groupToDelete, setGroupToDelete] = useState<{ id: string; name: string } | null>(null);

  // Check if user can edit/create groups
  const canManageGroups = userProfile?.role !== 'viewer';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [groupsData, membersData] = await Promise.all([
        teamGroupService.getAllGroups(),
        teamService.getAllMembers()
      ]);
      
      setGroups(groupsData);
      setTeamMembers(membersData);
      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (groupData: Omit<TeamGroup, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!userProfile) return;
    
    try {
      setLoading(true);
      await teamGroupService.createGroup(groupData, userProfile.uid);
      await loadData();
      setShowCreateModal(false);
    } catch (err) {
      console.error('Error creating group:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateGroup = async (groupId: string, updates: Partial<TeamGroup>) => {
    if (!userProfile) return;
    
    try {
      setLoading(true);
      await teamGroupService.updateGroup(groupId, updates, userProfile.uid);
      await loadData();
      setEditGroup(null);
    } catch (err) {
      console.error('Error updating group:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (!userProfile) return;
    
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce groupe ?')) {
      return;
    }
    
    try {
      setLoading(true);
      await teamGroupService.deleteGroup(groupId, userProfile.uid);
      setGroupToDelete(null);
      toast.success('✨ Groupe supprimé avec succès');
      await loadData();
    } catch (err) {
      console.error('Error deleting group:', err);
      setError(err as Error);
      toast.error('❌ Erreur lors de la suppression du groupe');
    } finally {
      setLoading(false);
    }
  };

  // Filter groups based on search query
  const filteredGroups = groups.filter(group => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    return group.name.toLowerCase().includes(query) ||
           group.description?.toLowerCase().includes(query);
  });

  // Get members not in any group
  const membersWithoutGroup = teamMembers.filter(member => 
    !groups.some(group => group.members.includes(member.id))
  );

  if (loading && !groups.length) {
    return <LoadingState message="Chargement des groupes..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <UserGroup className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Groupes d'Équipe</h2>
              <p className="text-blue-100 dark:text-blue-200">Gérez les groupes et les équipes projet</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/team')}
              className="flex items-center gap-1 px-3 py-1 bg-white/10 text-white rounded-lg hover:bg-white/20"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Retour</span>
            </button>
            
            {canManageGroups && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 bg-white text-blue-600 dark:bg-white/90 dark:text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-white/80 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Nouveau groupe
              </button>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Total des groupes</div>
            <div className="text-3xl font-bold">{groups.length}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Membres</div>
            <div className="text-3xl font-bold">{teamMembers.length}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Sans groupe</div>
            <div className="text-3xl font-bold">
              {membersWithoutGroup.length}
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher un groupe..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
        />
      </div>

      {/* Groups List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGroups.map(group => {
          const groupMembers = teamMembers.filter(member => 
            group.members.includes(member.id)
          );
          
          const leader = teamMembers.find(member => 
            member.id === group.leaderId
          );
          
          // Use the group photo if available, otherwise use the default image
          const groupImage = group.photoUrl || DEFAULT_GROUP_IMAGE;
          
          return (
            <div
              key={group.id}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg dark:hover:shadow-lg dark:hover:shadow-black/5 transition-shadow"
              style={{
                borderLeft: `4px solid ${group.color || '#3B82F6'}`
              }}
            >
              {/* Group image */}
              <div className="h-40 w-full overflow-hidden">
                <img 
                  src={groupImage} 
                  alt={group.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {group.name}
                  </h3>
                  
                  {canManageGroups && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditGroup(group)}
                        className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setGroupToDelete({ id: group.id, name: group.name })}
                        className="p-1 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                
                {group.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {group.description}
                  </p>
                )}
                
                {leader && (
                  <div className="flex items-center gap-2 mb-4 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <img
                      src={leader.avatar}
                      alt={leader.name}
                      className="w-6 h-6 rounded-full"
                    />
                    <span className="text-sm text-blue-800 dark:text-blue-300">
                      {leader.name} (Responsable)
                    </span>
                  </div>
                )}
                
                <div className="mt-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Membres ({groupMembers.length})
                  </h4>
                  
                  <div className="flex flex-wrap gap-2">
                    {groupMembers.slice(0, 5).map(member => (
                      <img
                        key={member.id}
                        src={member.avatar}
                        alt={member.name}
                        title={member.name}
                        className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-800"
                      />
                    ))}
                    
                    {groupMembers.length > 5 && (
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-800 dark:text-gray-200 border-2 border-white dark:border-gray-800">
                        +{groupMembers.length - 5}
                      </div>
                    )}
                    
                    {groupMembers.length === 0 && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Aucun membre
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        
        {filteredGroups.length === 0 && (
          <div className="col-span-full text-center py-12">
            <UserGroup className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Aucun groupe trouvé
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {searchQuery 
                ? "Aucun groupe ne correspond à votre recherche"
                : "Commencez par créer un nouveau groupe"}
            </p>
            
            {canManageGroups && searchQuery === "" && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Créer un groupe</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Membres sans groupe */}
      {membersWithoutGroup.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            Membres sans groupe ({membersWithoutGroup.length})
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {membersWithoutGroup.map(member => (
              <div
                key={member.id}
                className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg"
              >
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">{member.name}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Modals */}
      {showCreateModal && (
        <CreateGroupModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateGroup}
          teamMembers={teamMembers}
        />
      )}
      
      {editGroup && (
        <EditGroupModal
          group={editGroup}
          onClose={() => setEditGroup(null)}
          onSubmit={(updates) => handleUpdateGroup(editGroup.id, updates)}
          teamMembers={teamMembers}
        />
      )}

      {/* Modal de confirmation de suppression */}
      {groupToDelete && (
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
                Vous êtes sur le point de supprimer le groupe "{groupToDelete.name}". Cette action ne pourra pas être annulée.
              </p>
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Les membres du groupe seront retirés du groupe
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Les permissions associées au groupe seront supprimées
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/30 rounded-b-lg">
              <button
                onClick={() => setGroupToDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                onClick={() => handleDeleteGroup(groupToDelete.id)}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {loading ? 'Suppression...' : 'Supprimer le groupe'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamGroupsManager;