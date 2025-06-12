import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Check } from 'lucide-react';
import type { TeamMember } from '../../types/team';

interface MemberSelectorProps {
  members: TeamMember[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
}

const MemberSelector: React.FC<MemberSelectorProps> = ({
  members,
  selectedIds,
  onChange
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fermer le dropdown quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtrer les membres en fonction de la recherche
  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Trouver les membres sélectionnés
  const selectedMembers = members.filter(member => 
    selectedIds.includes(member.id)
  );

  const toggleMember = (memberId: string) => {
    onChange(
      selectedIds.includes(memberId)
        ? selectedIds.filter(id => id !== memberId)
        : [...selectedIds, memberId]
    );
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Zone des badges des membres sélectionnés */}
      <div className="mb-2 flex flex-wrap gap-2">
        {selectedMembers.map(member => (
          <span
            key={member.id}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200"
          >
            <img
              src={member.avatar}
              alt={member.name}
              className="w-4 h-4 rounded-full"
            />
            {member.name}
            <button
              type="button"
              onClick={() => toggleMember(member.id)}
              className="ml-1 hover:text-purple-600 dark:hover:text-purple-400"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>

      {/* Champ de recherche avec bouton pour ouvrir/fermer la liste */}
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={() => setIsDropdownOpen(true)}
            placeholder="Rechercher des membres..."
            className="w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
          />
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            {isDropdownOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <span className="text-sm">⌄</span>
            )}
          </button>
        </div>

        {/* Liste déroulante des membres */}
        {isDropdownOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {filteredMembers.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                Aucun membre trouvé
              </div>
            ) : (
              filteredMembers.map(member => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => toggleMember(member.id)}
                  className={`w-full px-4 py-2 text-left flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-600 ${
                    selectedIds.includes(member.id)
                      ? 'bg-purple-50 dark:bg-purple-900/30'
                      : ''
                  }`}
                >
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {member.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {member.role}
                    </div>
                  </div>
                  {selectedIds.includes(member.id) && (
                    <Check className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  )}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberSelector; 