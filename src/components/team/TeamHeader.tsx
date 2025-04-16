import React from 'react';
import { Users, Plus, Group as UserGroup } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { TeamMember } from '../../types/team';

interface TeamHeaderProps {
  teamMembers: TeamMember[];
  isViewer: boolean;
  onAddMember: () => void;
}

const TeamHeader: React.FC<TeamHeaderProps> = ({ teamMembers, isViewer, onAddMember }) => {
  const navigate = useNavigate();
  
  // Calculer les statistiques de l'équipe
  const stats = {
    totalMembers: teamMembers.length,
    averageLevel: teamMembers.length > 0
      ? (teamMembers.reduce((acc, member) => acc + member.level, 0) / teamMembers.length).toFixed(1)
      : '0',
    totalBadges: teamMembers.reduce((acc, member) => acc + member.badges.length, 0)
  };

  return (
    <div className="bg-gradient-to-r from-eyone-blue to-eyone-blue/80 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Équipe</h2>
            <p className="text-blue-100">Gérez votre équipe et leurs rôles</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/team/groups')}
            className="flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-colors"
          >
            <UserGroup className="w-4 h-4" />
            Gérer les groupes
          </button>
          {!isViewer && (
            <button
              onClick={onAddMember}
              className="flex items-center gap-2 bg-white text-eyone-blue px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Ajouter un membre
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-lg mb-1">Membres actifs</div>
          <div className="text-3xl font-bold">{stats.totalMembers}</div>
        </div>

        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-lg mb-1">Niveau moyen</div>
          <div className="text-3xl font-bold">{stats.averageLevel}</div>
        </div>

        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-lg mb-1">Badges gagnés</div>
          <div className="text-3xl font-bold">{stats.totalBadges}</div>
        </div>
      </div>
    </div>
  );
};

export default TeamHeader;