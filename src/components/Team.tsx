import React, { useState, useEffect } from 'react';
import { Users, Plus, Search } from 'lucide-react';
import TeamList from './TeamList';
import CreateTeamMemberForm from './forms/CreateTeamMemberForm';
import { teamService } from '../services/teamService';
import type { TeamMember } from '../types/team';
import { useAuth } from '../contexts/AuthContext';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

const Team: React.FC = () => {
  const { userProfile } = useAuth();
  const isSuperAdmin = userProfile?.role === 'superadmin';
  const isViewer = userProfile?.role === 'viewer';

  const [showAddMemberForm, setShowAddMemberForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadTeamMembers();
  }, []);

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
        level: 1,
        points: 0,
        badges: [],
        skills: newMember.skills
      });

      setTeamMembers(prev => [member, ...prev]);
      setShowAddMemberForm(false);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        const results = await teamService.searchMembers(query);
        setTeamMembers(results);
      } catch (err) {
        setError(err as Error);
      }
    } else {
      loadTeamMembers();
    }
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
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Équipe</h2>
              <p className="text-blue-100">Gérez votre équipe et leurs rôles</p>
            </div>
          </div>
          {!isViewer && (
            <button
              onClick={() => setShowAddMemberForm(true)}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Ajouter un membre
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Membres actifs</div>
            <div className="text-3xl font-bold">{teamMembers.length}</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Niveau moyen</div>
            <div className="text-3xl font-bold">
              {teamMembers.length > 0
                ? (teamMembers.reduce((acc, member) => acc + member.level, 0) / teamMembers.length).toFixed(1)
                : '0'}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Badges gagnés</div>
            <div className="text-3xl font-bold">
              {teamMembers.reduce((acc, member) => acc + member.badges.length, 0)}
            </div>
          </div>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Rechercher un membre..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Liste des membres */}
      <TeamList 
        members={teamMembers} 
        onMemberUpdated={loadTeamMembers}
      />

      {/* Modal d'ajout de membre */}
      {showAddMemberForm && (
        <CreateTeamMemberForm
          onSubmit={handleAddMember}
          onClose={() => setShowAddMemberForm(false)}
        />
      )}
    </div>
  );
};

export default Team;