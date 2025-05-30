import React, { useState } from 'react';
import { Star, Award, TrendingUp, MessageSquare, Trophy, X, Edit2, Trash2, Eye, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { TeamMember } from '../types/team';
import AchievementsPanel from './AchievementsPanel';
import { teamService } from '../services/teamService';
import ViewMemberModal from './modals/ViewMemberModal';
import EditMemberModal from './modals/EditMemberModal';
import { toast } from 'react-hot-toast';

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
  const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);

  const handleDeleteMember = async (member: TeamMember) => {
    if (!isSuperAdmin) return;
    
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer ${member.name} ?`)) {
      return;
    }

    try {
      setLoading(true);
      await teamService.deleteMember(member.id);
      setMemberToDelete(null);
      toast.success(`✨ ${member.name} a été retiré(e) de l'équipe`);
      onMemberUpdated?.();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast.error('❌ Erreur lors de la suppression du membre');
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
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      alert('Erreur lors de la mise à jour du membre');
    } finally {
      setLoading(false);
    }
  };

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
                    onClick={() => setMemberToDelete(member)}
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

      {/* Modal de confirmation de suppression */}
      {memberToDelete && (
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
                Vous êtes sur le point de retirer {memberToDelete.name} de l'équipe. Cette action ne pourra pas être annulée.
              </p>
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Le membre sera retiré de tous ses groupes
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    Les tâches assignées seront désassignées
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                    L'accès aux ressources de l'équipe sera révoqué
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/30 rounded-b-lg">
              <button
                onClick={() => setMemberToDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                onClick={() => handleDeleteMember(memberToDelete)}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {loading ? 'Suppression...' : 'Retirer de l\'équipe'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamList;