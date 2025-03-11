import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Users, Star, Award } from 'lucide-react';
import type { TeamMember } from '../types/team';

interface TeamOrgChartProps {
  members: TeamMember[];
}

const TeamOrgChart: React.FC<TeamOrgChartProps> = ({ members }) => {
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [hoveredMember, setHoveredMember] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setExpandedNodes(members.map(m => m.id));
  }, [members]);

  const buildHierarchy = () => {
    const hierarchy: Record<string, TeamMember[]> = {};
    const roots: TeamMember[] = [];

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
    const subordinates = hierarchy[member.id] || [];

    return (
      <div key={member.id} className="flex flex-col items-center">
        {/* Carte du membre */}
        <div
          className={`relative bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 transition-all duration-300 w-[200px] ${
            isHovered ? 'shadow-md' : 'shadow-sm'
          }`}
          onMouseEnter={() => setHoveredMember(member.id)}
          onMouseLeave={() => setHoveredMember(null)}
        >
          <div className="p-2">
            <div className="flex items-center gap-2">
              <img
                src={member.avatar}
                alt={member.name}
                className="w-7 h-7 rounded-full object-cover"
              />
              <div className="min-w-0 flex-1">
                <h4 className="font-medium text-gray-900 dark:text-white text-sm truncate">
                  {member.name}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {member.role}
                </p>
              </div>
              {hasSubordinates && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleNode(member.id);
                  }}
                  className="p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            {/* Badges et compétences */}
            <div className="mt-1.5 flex flex-wrap gap-1">
              {member.skills.slice(0, 2).map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-1 py-0.5 rounded text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  {skill}
                </span>
              ))}
              {member.skills.length > 2 && (
                <span className="inline-flex items-center px-1 py-0.5 rounded text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                  +{member.skills.length - 2}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Lignes de connexion et subordonnés */}
        {hasSubordinates && isExpanded && (
          <>
            {/* Ligne verticale depuis le parent */}
            <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
            
            {/* Ligne horizontale au-dessus des subordonnés */}
            <div className="relative">
              <div className="absolute left-1/2 -translate-x-1/2 h-px bg-gray-200 dark:bg-gray-700" style={{
                width: `${Math.max((subordinates.length - 1) * 220, 0)}px`
              }} />
            </div>

            {/* Conteneur des subordonnés */}
            <div className="flex gap-5 pt-4">
              {subordinates.map(subordinate => (
                <div key={subordinate.id} className="flex flex-col items-center">
                  {/* Ligne verticale vers chaque subordonné */}
                  <div className="w-px h-4 bg-gray-200 dark:bg-gray-700 -mt-4" />
                  {renderMemberCard(subordinate, level + 1)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4" ref={containerRef}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-base font-medium text-gray-900 dark:text-white">
            Organigramme
          </h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            • {members.length} membres
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setExpandedNodes(members.map(m => m.id))}
            className="text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            Développer
          </button>
          <span className="text-gray-300 dark:text-gray-600">|</span>
          <button
            onClick={() => setExpandedNodes([])}
            className="text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            Réduire
          </button>
        </div>
      </div>

      <div className="flex justify-center overflow-x-auto pb-4">
        <div className="space-y-8">
          {roots.map(root => renderMemberCard(root))}
        </div>
      </div>
    </div>
  );
};

export default TeamOrgChart;