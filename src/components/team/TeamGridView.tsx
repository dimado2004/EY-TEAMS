import React from 'react';
import { Star, Award, TrendingUp, MessageSquare, Trophy, X, Edit2, Trash2, Eye } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { TeamMember } from '../../types/team';

const DEFAULT_AVATAR = 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png';

interface TeamGridViewProps {
  members: TeamMember[];
  onView: (member: TeamMember) => void;
  onEdit: (member: TeamMember) => void;
  onDelete: (member: TeamMember) => void;
  onShowAchievements: (member: TeamMember) => void;
}

const TeamGridView: React.FC<TeamGridViewProps> = ({
  members,
  onView,
  onEdit,
  onDelete,
  onShowAchievements
}) => {
  const { userProfile } = useAuth();
  const isSuperAdmin = userProfile?.role === 'superadmin';
  const isViewer = userProfile?.role === 'viewer';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {members.map((member) => {
        const manager = members.find(m => m.id === member.managerId);
        
        return (
          <div
            key={member.id}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/5 transition-shadow"
          >
            <div className="flex flex-col items-center text-center">
              <img
                src={member.avatar || DEFAULT_AVATAR}
                alt={member.name}
                className="w-24 h-24 rounded-full object-cover mb-4"
              />
              <h4 className="font-medium text-gray-900 dark:text-white">{member.name}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{member.role}</p>
              {manager && (
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                  Manager: {manager.name}
                </p>
              )}

              <div className="flex items-center gap-3 mt-4">
                <div className="flex items-center gap-1">
                  <Trophy className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Niv. {member.level}</span>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{member.points} pts</div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {member.skills.slice(0, 3).map((skill, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs"
                  >
                    {skill}
                  </span>
                ))}
                {member.skills.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 rounded-full text-xs">
                    +{member.skills.length - 3}
                  </span>
                )}
              </div>

              <div className="flex justify-center gap-2 mt-6">
                <button
                  onClick={() => onView(member)}
                  className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg"
                  title="Voir"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onShowAchievements(member)}
                  className="p-2 text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 rounded-lg"
                  title="Réalisations"
                >
                  <Trophy className="w-4 h-4" />
                </button>
                {!isViewer && (
                  <button
                    onClick={() => onEdit(member)}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 rounded-lg"
                    title="Modifier"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                {isSuperAdmin && (
                  <button
                    onClick={() => onDelete(member)}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TeamGridView;