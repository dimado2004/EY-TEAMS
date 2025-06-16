import React, { useState } from 'react';
import { Users, Plus, Group as UserGroup, Info, TrendingUp, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { TeamMember } from '../../types/team';

interface TeamHeaderProps {
  teamMembers: TeamMember[];
  isViewer: boolean;
  onAddMember: () => void;
}

const TeamHeader: React.FC<TeamHeaderProps> = ({ teamMembers, isViewer, onAddMember }) => {
  const navigate = useNavigate();
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);
  
  // Calculer les statistiques de l'équipe
  const stats = {
    totalMembers: teamMembers.length,
    averageLevel: teamMembers.length > 0
      ? (teamMembers.reduce((acc, member) => acc + member.level, 0) / teamMembers.length).toFixed(1)
      : '0',
    totalBadges: teamMembers.reduce((acc, member) => acc + member.badges.length, 0)
  };

  return (
    <div className="bg-gradient-to-br from-eyone-blue via-eyone-blue/90 to-indigo-600 rounded-xl shadow-xl overflow-hidden">
      <div className="p-4 sm:p-6 md:p-8">
        {/* En-tête principal */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 sm:mb-8">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-inner">
              <Users className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">Équipe</h2>
              <p className="text-blue-100 text-sm sm:text-base">Gérez votre équipe et leurs rôles</p>
            </div>
          </div>
          
          {/* Boutons d'action */}
          <div className="flex flex-wrap gap-3 mt-4 sm:mt-0 sm:ml-auto">
            <button
              onClick={() => navigate('/team/groups')}
              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-white/20 transition-all duration-300 text-sm sm:text-base flex-1 sm:flex-auto justify-center sm:justify-start"
            >
              <UserGroup className="w-4 h-4" />
              <span className="sm:inline">Groupes</span>
            </button>
            {!isViewer && (
              <button
                onClick={onAddMember}
                className="flex items-center gap-2 bg-white text-eyone-blue px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300 text-sm sm:text-base flex-1 sm:flex-auto justify-center sm:justify-start shadow-lg"
              >
                <Plus className="w-4 h-4" />
                <span className="sm:inline">Ajouter</span>
              </button>
            )}
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Membres actifs */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-5 transition-all duration-300 hover:bg-white/20">
            <div className="flex items-center gap-3 mb-2 sm:mb-3 text-blue-100">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium text-sm sm:text-base">Membres actifs</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'members' ? null : 'members')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{stats.totalMembers}</div>
            {showInfoTooltip === 'members' && (
              <div className="mt-2 p-2 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Nombre total de membres dans l'équipe
              </div>
            )}
          </div>

          {/* Niveau moyen */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-5 transition-all duration-300 hover:bg-white/20">
            <div className="flex items-center gap-3 mb-2 sm:mb-3 text-blue-100">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium text-sm sm:text-base">Niveau moyen</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'level' ? null : 'level')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{stats.averageLevel}</div>
            {showInfoTooltip === 'level' && (
              <div className="mt-2 p-2 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Niveau moyen de l'équipe basé sur l'expérience
              </div>
            )}
          </div>

          {/* Badges gagnés */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-5 transition-all duration-300 hover:bg-white/20">
            <div className="flex items-center gap-3 mb-2 sm:mb-3 text-blue-100">
              <Award className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium text-sm sm:text-base">Badges gagnés</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'badges' ? null : 'badges')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{stats.totalBadges}</div>
            {showInfoTooltip === 'badges' && (
              <div className="mt-2 p-2 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Nombre total de badges obtenus par l'équipe
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamHeader;