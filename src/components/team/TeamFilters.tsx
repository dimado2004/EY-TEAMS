import React from 'react';
import { Search, Filter, X } from 'lucide-react';

interface FiltersState {
  search: string;
  roles: string[];
  levelRange: {
    min: string;
    max: string;
  };
  skills: string[];
  sortBy: 'name' | 'level' | 'points';
  sortOrder: 'asc' | 'desc';
}

interface TeamFiltersProps {
  filters: FiltersState;
  showFilters: boolean;
  uniqueRoles: string[];
  uniqueSkills: string[];
  onFiltersChange: (filters: FiltersState) => void;
  onToggleFilters: () => void;
  onReset: () => void;
}

const TeamFilters: React.FC<TeamFiltersProps> = ({
  filters,
  showFilters,
  uniqueRoles,
  uniqueSkills,
  onFiltersChange,
  onToggleFilters,
  onReset
}) => {
  const toggleSkill = (skill: string) => {
    const newSkills = filters.skills.includes(skill)
      ? filters.skills.filter(s => s !== skill)
      : [...filters.skills, skill];
    onFiltersChange({ ...filters, skills: newSkills });
  };

  const toggleRole = (role: string) => {
    const newRoles = filters.roles.includes(role)
      ? filters.roles.filter(r => r !== role)
      : [...filters.roles, role];
    onFiltersChange({ ...filters, roles: newRoles });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder="Rechercher un membre..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>
        </div>
        <button
          onClick={onToggleFilters}
          className="flex items-center justify-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <Filter className="w-4 h-4" />
          <span className="sm:inline">Filtres</span>
          {(filters.roles.length > 0 || filters.skills.length > 0 || filters.levelRange.min || filters.levelRange.max) && (
            <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-blue-500 rounded-full">
              {filters.roles.length + filters.skills.length + (filters.levelRange.min ? 1 : 0) + (filters.levelRange.max ? 1 : 0)}
            </span>
          )}
        </button>
      </div>

      {showFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Rôles */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rôles
              </label>
              <div className="space-y-2 max-h-32 sm:max-h-40 overflow-y-auto pr-2">
                {uniqueRoles.map((role) => (
                  <label key={role} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.roles.includes(role)}
                      onChange={() => toggleRole(role)}
                      className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{role}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Niveau */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Niveau
              </label>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <input
                    type="number"
                    min="1"
                    placeholder="Min"
                    value={filters.levelRange.min}
                    onChange={(e) => onFiltersChange({
                      ...filters,
                      levelRange: { ...filters.levelRange, min: e.target.value }
                    })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    min="1"
                    placeholder="Max"
                    value={filters.levelRange.max}
                    onChange={(e) => onFiltersChange({
                      ...filters,
                      levelRange: { ...filters.levelRange, max: e.target.value }
                    })}
                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                  />
                </div>
              </div>
            </div>

            {/* Tri */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Trier par
              </label>
              <div className="flex gap-2">
                <select
                  value={filters.sortBy}
                  onChange={(e) => onFiltersChange({
                    ...filters,
                    sortBy: e.target.value as typeof filters.sortBy
                  })}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="name">Nom</option>
                  <option value="level">Niveau</option>
                  <option value="points">Points</option>
                </select>
                <button
                  onClick={() => onFiltersChange({
                    ...filters,
                    sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc'
                  })}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                  title={filters.sortOrder === 'asc' ? 'Croissant' : 'Décroissant'}
                >
                  {filters.sortOrder === 'asc' ? '↑' : '↓'}
                </button>
              </div>
            </div>
          </div>

          {/* Compétences */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Compétences
            </label>
            <div className="flex flex-wrap gap-2">
              {uniqueSkills.map((skill) => (
                <button
                  key={skill}
                  onClick={() => toggleSkill(skill)}
                  className={`px-2 py-1 rounded-full text-xs transition-colors ${
                    filters.skills.includes(skill)
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          {/* Réinitialiser les filtres */}
          {(filters.search || filters.roles.length > 0 || filters.skills.length > 0 || 
            filters.levelRange.min || filters.levelRange.max || 
            filters.sortBy !== 'name' || filters.sortOrder !== 'asc') && (
            <div className="flex justify-end mt-4">
              <button
                onClick={onReset}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
                <span className="sm:inline">Réinitialiser</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TeamFilters;