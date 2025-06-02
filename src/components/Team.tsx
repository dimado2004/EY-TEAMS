import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { teamService } from '../services/teamService';
import type { TeamMember } from '../types/team';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import TeamHeader from './team/TeamHeader';
import TeamFilters from './team/TeamFilters';
import TeamList from './TeamList';
import TeamGridView from './team/TeamGridView';
import TeamOrgChart from './TeamOrgChart';
import TeamViewSelector, { ViewMode } from './team/TeamViewSelector';
import CreateTeamMemberForm from './forms/CreateTeamMemberForm';
import ViewMemberModal from './modals/ViewMemberModal';
import EditMemberModal from './modals/EditMemberModal';
import AchievementsPanel from './AchievementsPanel';
import { X, Trophy, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Team: React.FC = () => {
  const { userProfile } = useAuth();
  const isSuperAdmin = userProfile?.role === 'superadmin';
  const isViewer = userProfile?.role === 'viewer';

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [showAddMemberForm, setShowAddMemberForm] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // États pour les modales
  const [viewMember, setViewMember] = useState<TeamMember | null>(null);
  const [editMember, setEditMember] = useState<TeamMember | null>(null);
  const [selectedMemberForAchievements, setSelectedMemberForAchievements] = useState<TeamMember | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  // États des filtres
  const [filters, setFilters] = useState({
    search: '',
    roles: [] as string[],
    levelRange: {
      min: '',
      max: ''
    },
    skills: [] as string[],
    sortBy: 'name' as 'name' | 'level' | 'points',
    sortOrder: 'asc' as 'asc' | 'desc'
  });

  // Valeurs uniques pour les filtres
  const [uniqueRoles, setUniqueRoles] = useState<string[]>([]);
  const [uniqueSkills, setUniqueSkills] = useState<string[]>([]);

  useEffect(() => {
    loadTeamMembers();
  }, []);

  useEffect(() => {
    // Extraire les valeurs uniques pour les filtres
    const roles = Array.from(new Set(teamMembers.map(m => m.role)));
    const skills = Array.from(new Set(teamMembers.flatMap(m => m.skills)));
    
    setUniqueRoles(roles);
    setUniqueSkills(skills);
  }, [teamMembers]);

  const loadTeamMembers = async () => {
    try {
      setLoading(true);
      const members = await teamService.getAllMembers();
      setTeamMembers(members);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (newMember: any) => {
    try {
      setLoading(true);
      const member = await teamService.createMember({
        name: newMember.name,
        email: newMember.email,
        role: newMember.role,
        avatar: newMember.avatar,
        managerId: newMember.managerId,
        level: 1,
        points: 0,
        badges: [],
        skills: newMember.skills
      });

      setTeamMembers(prev => [member, ...prev]);
      setShowAddMemberForm(false);
      toast.success('Nouveau membre ajouté avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'ajout:', error);
      setError(error as Error);
      toast.error('Erreur lors de l\'ajout du membre');
    } finally {
      setLoading(false);
    }
  };

  const handleEditMember = async (member: TeamMember) => {
    try {
      setLoading(true);
      await teamService.updateMember(member.id, member);
      await loadTeamMembers();
      setEditMember(null);
      toast.success(`${member.name} a été mis à jour avec succès`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      setError(error as Error);
      toast.error('Erreur lors de la mise à jour du membre');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMember = async (member: TeamMember) => {
    try {
      setLoading(true);
      await teamService.deleteMember(member.id);
      setTeamMembers(prev => prev.filter(m => m.id !== member.id));
      setShowDeleteModal(false);
      toast.success(`${member.name} a été retiré de l'équipe`);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      setError(error as Error);
      toast.error('Erreur lors de la suppression du membre');
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      roles: [],
      levelRange: {
        min: '',
        max: ''
      },
      skills: [],
      sortBy: 'name',
      sortOrder: 'asc'
    });
  };

  // Filtrer et trier les membres
  const filteredMembers = teamMembers
    .filter(member => {
      // Filtre de recherche
      if (filters.search && !member.name.toLowerCase().includes(filters.search.toLowerCase())) {
        return false;
      }

      // Filtre de rôles
      if (filters.roles.length > 0 && !filters.roles.includes(member.role)) {
        return false;
      }

      // Filtre de niveau
      if (filters.levelRange.min && member.level < parseInt(filters.levelRange.min)) {
        return false;
      }
      if (filters.levelRange.max && member.level > parseInt(filters.levelRange.max)) {
        return false;
      }

      // Filtre de compétences
      if (filters.skills.length > 0 && !filters.skills.every(skill => member.skills.includes(skill))) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const order = filters.sortOrder === 'asc' ? 1 : -1;
      
      switch (filters.sortBy) {
        case 'level':
          return (a.level - b.level) * order;
        case 'points':
          return (a.points - b.points) * order;
        default:
          return a.name.localeCompare(b.name) * order;
      }
    });

  // Modal de confirmation de suppression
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
            Êtes-vous sûr de vouloir supprimer {selectedMember?.name} ?
          </p>

          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={() => setShowDeleteModal(false)}
              className="px-4 py-2 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
            >
              Annuler
            </button>
            <button
              onClick={() => selectedMember && handleDeleteMember(selectedMember)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const onDeleteMember = (member: TeamMember) => {
    setSelectedMember(member);
    setShowDeleteModal(true);
  };

  if (loading && !teamMembers.length) {
    return <LoadingState message="Chargement de l'équipe..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadTeamMembers} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <TeamHeader
        teamMembers={teamMembers}
        isViewer={isViewer}
        onAddMember={() => setShowAddMemberForm(true)}
      />

      {/* Filtres et sélecteur de vue */}
      <div className="flex flex-col md:flex-row gap-4 items-start">
        <div className="flex-1">
          <TeamFilters
            filters={filters}
            showFilters={showFilters}
            uniqueRoles={uniqueRoles}
            uniqueSkills={uniqueSkills}
            onFiltersChange={setFilters}
            onToggleFilters={() => setShowFilters(!showFilters)}
            onReset={resetFilters}
          />
        </div>
        <TeamViewSelector
          currentView={viewMode}
          onViewChange={setViewMode}
        />
      </div>

      {/* Vue sélectionnée */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6">
        {viewMode === 'list' && (
          <TeamList 
            members={filteredMembers}
            onMemberUpdated={loadTeamMembers}
          />
        )}

        {viewMode === 'grid' && (
          <TeamGridView
            members={filteredMembers}
            onView={setViewMember}
            onEdit={setEditMember}
            onDelete={onDeleteMember}
            onShowAchievements={setSelectedMemberForAchievements}
          />
        )}

        {viewMode === 'org' && (
          <TeamOrgChart members={filteredMembers} />
        )}
      </div>

      {/* Modales */}
      {showAddMemberForm && (
        <CreateTeamMemberForm
          onSubmit={handleAddMember}
          onClose={() => setShowAddMemberForm(false)}
          teamMembers={teamMembers}
        />
      )}

      {viewMember && (
        <ViewMemberModal
          member={viewMember}
          onClose={() => setViewMember(null)}
        />
      )}

      {editMember && (
        <EditMemberModal
          member={editMember}
          teamMembers={teamMembers}
          onClose={() => setEditMember(null)}
          onSubmit={handleEditMember}
          loading={loading}
        />
      )}

      {selectedMemberForAchievements && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center z-10">
              <div className="flex items-center gap-3">
                <Trophy className="w-6 h-6 text-yellow-500" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Réalisations de {selectedMemberForAchievements.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedMemberForAchievements(null)}
                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <AchievementsPanel member={selectedMemberForAchievements} />
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && <DeleteModal />}
    </div>
  );
};

export default Team;