import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Users, Star, Award, Mail, Phone, Building2, MapPin } from 'lucide-react';
import type { TeamMember } from '../types/team';

interface TeamOrgChartProps {
  members: TeamMember[];
}

const TeamOrgChart: React.FC<TeamOrgChartProps> = ({ members }) => {
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [hoveredMember, setHoveredMember] = useState<string | null>(null);
  const [departments, setDepartments] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Extraire les départements uniques
    const uniqueDepartments = Array.from(new Set(members.map(m => m.department || 'Other')));
    setDepartments(uniqueDepartments);

    // Développer tous les nœuds par défaut
    setExpandedNodes(members.map(m => m.id));
  }, [members]);

  // Construire la hiérarchie
  const buildHierarchy = () => {
    const hierarchy: Record<string, TeamMember[]> = {};
    const roots: TeamMember[] = [];

    // Grouper les membres par managerId
    members.forEach(member => {
      if (!member.managerId) {
        roots.push(member);
      } else {
        if (!hierarchy[member.managerId]) {
          hierarchy[member.managerId] = [];
        }
        hierarchy[member.managerId].push(member);
      }
    });

    return { roots, hierarchy };
  };

  const { roots, hierarchy } = buildHierarchy();

  const toggleNode = (memberId: string) => {
    setExpandedNodes(prev => 
      prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const renderMemberCard = (member: TeamMember, level: number = 0) => {
    const isExpanded = expandedNodes.includes(member.id);
    const hasSubordinates = hierarchy[member.id]?.length > 0;
    const isHovered = hoveredMember === member.id;
    const manager = members.find(m => m.id === member.managerId);

    return (
      <div
        key={member.id}
        className={`relative ${level > 0 ? 'ml-12' : ''}`}
      >
        {/* Lignes de connexion */}
        {level > 0 && (
          <>
            <div className="absolute -left-12 top-1/2 w-12 h-px bg-gray-300" />
            <div className="absolute -left-12 top-0 bottom-1/2 w-px bg-gray-300" />
          </>
        )}

        {/* Carte du membre */}
        <div
          className={`relative bg-white rounded-lg shadow-lg transition-all duration-300 ${
            isHovered ? 'scale-105 z-10' : ''
          }`}
          onMouseEnter={() => setHoveredMember(member.id)}
          onMouseLeave={() => setHoveredMember(null)}
        >
          {/* Bannière supérieure */}
          <div className={`h-16 rounded-t-lg bg-gradient-to-r ${
            member.role === 'superadmin' ? 'from-purple-600 to-indigo-600' :
            member.role === 'admin' ? 'from-red-600 to-pink-600' :
            member.role === 'manager' ? 'from-blue-600 to-cyan-600' :
            member.role === 'team_lead' ? 'from-green-600 to-teal-600' :
            'from-gray-600 to-gray-500'
          }`} />

          {/* Photo de profil */}
          <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
            <img
              src={member.avatar}
              alt={member.name}
              className="w-16 h-16 rounded-full border-4 border-white shadow-lg object-cover"
            />
          </div>

          {/* Contenu principal */}
          <div className="pt-10 p-4">
            <div className="text-center">
              <h4 className="text-lg font-semibold text-gray-900">{member.name}</h4>
              <p className="text-sm text-gray-600">{member.role}</p>
              {manager && (
                <p className="text-xs text-gray-500 mt-1">
                  Rapporte à {manager.name}
                </p>
              )}
            </div>

            {/* Statistiques */}
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="bg-gray-50 rounded-lg p-2">
                <div className="text-sm font-medium text-gray-900">{member.level}</div>
                <div className="text-xs text-gray-600">Niveau</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <div className="text-sm font-medium text-gray-900">{member.points}</div>
                <div className="text-xs text-gray-600">Points</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-2">
                <div className="text-sm font-medium text-gray-900">{member.badges.length}</div>
                <div className="text-xs text-gray-600">Badges</div>
              </div>
            </div>

            {/* Compétences */}
            <div className="mt-4">
              <div className="flex flex-wrap gap-1 justify-center">
                {member.skills.slice(0, 3).map((skill, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                  >
                    {skill}
                  </span>
                ))}
                {member.skills.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
                    +{member.skills.length - 3}
                  </span>
                )}
              </div>
            </div>

            {/* Informations supplémentaires (visibles au survol) */}
            <div className={`mt-4 space-y-2 overflow-hidden transition-all duration-300 ${
              isHovered ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'
            }`}>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="w-4 h-4" />
                <span className="truncate">{member.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Building2 className="w-4 h-4" />
                <span>{member.department || 'Non assigné'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{member.location || 'Non spécifié'}</span>
              </div>
            </div>

            {/* Indicateur de subordonnés */}
            {hasSubordinates && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => toggleNode(member.id)}
                  className="w-full flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-gray-900"
                >
                  <Users className="w-4 h-4" />
                  <span>{hierarchy[member.id].length} membres</span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Subordonnés */}
        {hasSubordinates && isExpanded && (
          <div className={`mt-8 grid grid-cols-${Math.min(hierarchy[member.id].length, 4)} gap-8 relative transition-all duration-300`}>
            {hierarchy[member.id].map(subordinate => (
              <div key={subordinate.id} className="relative">
                {renderMemberCard(subordinate, level + 1)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-gray-50 rounded-lg p-8" ref={containerRef}>
      <div className="mb-8 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          Organigramme de l'équipe
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setExpandedNodes(members.map(m => m.id))}
            className="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700"
          >
            Tout développer
          </button>
          <button
            onClick={() => setExpandedNodes([])}
            className="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700"
          >
            Tout réduire
          </button>
        </div>
      </div>

      <div className="space-y-12">
        {roots.map(root => renderMemberCard(root))}
      </div>
    </div>
  );
};

export default TeamOrgChart;