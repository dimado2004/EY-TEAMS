import React, { useState } from 'react';
import { Star, Award, TrendingUp, MessageSquare, Trophy, X, Edit2, Trash2, Eye, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { TeamMember } from '../types/team';
import AchievementsPanel from './AchievementsPanel';
import { teamService } from '../services/teamService';
import ViewMemberModal from './modals/ViewMemberModal';
import EditMemberModal from './modals/EditMemberModal';
import { toast } from 'react-hot-toast';
import ErrorState from './ErrorState';

const DEFAULT_AVATAR = 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png';

interface TeamListProps {
  members: TeamMember[];
  onMemberUpdated?: () => void;
}

const TeamList: React.FC<TeamListProps> = ({ members, onMemberUpdated }) => {
  const { userProfile } = useAuth();
  const isSuperAdmin = userProfile?.role === 'superadmin';
  const isViewer = userProfile?.role === 'viewer';

  const [selectedMemberForAchievements, setSelectedMemberForAchievements] = useState<TeamMember | null>(null);
  const [viewMember, setViewMember] = useState<TeamMember | null>(null);
  const [editMember, setEditMember] = useState<TeamMember | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const handleDeleteMember = async (member: TeamMember) => {
    if (!isSuperAdmin) return;

    try {
      setLoading(true);
      await teamService.deleteMember(member.id);
      toast.success(`${member.name} a été retiré de l'équipe`);
      onMemberUpdated?.();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      setError(error as Error);
      toast.error('Erreur lors de la suppression du membre');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (member: TeamMember) => {
    try {
      setLoading(true);
      await teamService.updateMember(member.id, member);
      setEditMember(null);
      onMemberUpdated?.();
      toast.success(`${member.name} a été mis à jour avec succès`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      setError(error as Error);
      toast.error('Erreur lors de la mise à jour du membre');
    } finally {
      setLoading(false);
    }
  };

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

  if (error) {
    return <ErrorState error={error} onRetry={() => setError(null)} />;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((member) => {
          const manager = members.find(m => m.id === member.managerId);
          
          return (
            <div
              key={member.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/5 transition-shadow"
            >
              <div className="flex items-center gap-4">
                <img
                  src={member.avatar || DEFAULT_AVATAR}
                  alt={member.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-white">{member.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{member.role}</p>
                  {manager && (
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                      Manager: {manager.name}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">Niv. {member.level}</span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{member.points} pts</div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 mt-4">
                <button
                  onClick={() => setViewMember(member)}
                  className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg"
                  title="Voir"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedMemberForAchievements(member)}
                  className="p-2 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 rounded-lg"
                  title="Réalisations"
                >
                  <Trophy className="w-4 h-4" />
                </button>
                {!isViewer && (
                  <button
                    onClick={() => setEditMember(member)}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 rounded-lg"
                    title="Modifier"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                {isSuperAdmin && (
                  <button
                    onClick={() => onDeleteMember(member)}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg"
                    title="Supprimer"
                    disabled={loading}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modales */}
      {selectedMemberForAchievements && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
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

      {viewMember && (
        <ViewMemberModal
          member={viewMember}
          onClose={() => setViewMember(null)}
        />
      )}

      {editMember && (
        <EditMemberModal
          member={editMember}
          onClose={() => setEditMember(null)}
          onSubmit={handleEditSubmit}
          loading={loading}
          teamMembers={members}
        />
      )}

      {showDeleteModal && <DeleteModal />}
    </div>
  );
};

export default TeamList;