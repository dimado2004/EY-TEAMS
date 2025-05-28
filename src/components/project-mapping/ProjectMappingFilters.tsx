import React from 'react';
import { Search, Filter, X, ChevronUp, ChevronDown } from 'lucide-react';
import { ENVIRONMENT_LABELS } from '../../types/product';

interface ProjectMappingFiltersProps {
  selectedEnvironment: 'all' | keyof typeof ENVIRONMENT_LABELS;
  searchQuery: string;
  showFilters: boolean;
  onToggleFilters: () => void;
  onSelectEnvironment: (env: 'all' | keyof typeof ENVIRONMENT_LABELS) => void;
  onSearchChange: (query: string) => void;
  onResetFilters: () => void;
}

const ProjectMappingFilters: React.FC<ProjectMappingFiltersProps> = ({
  selectedEnvironment,
  searchQuery,
  showFilters,
  onToggleFilters,
  onSelectEnvironment,
  onSearchChange,
  onResetFilters
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Rechercher un projet..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
            />
            {searchQuery && (
              <button 
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        <button
          onClick={onToggleFilters}
          className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <Filter className="w-4 h-4" />
          Filtres avancés
          {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {showFilters && (
        <div className="mt-4 p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(ENVIRONMENT_LABELS).map(([key, label]) => (
              <label 
                key={key}
                className="flex items-center gap-2"
              >
                <input
                  type="checkbox"
                  checked={selectedEnvironment === 'all' || selectedEnvironment === key}
                  onChange={() => {
                    if (selectedEnvironment === key) {
                      onSelectEnvironment('all');
                    } else {
                      onSelectEnvironment(key as keyof typeof ENVIRONMENT_LABELS);
                    }
                  }}
                  className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                />
                <span className="text-gray-700 dark:text-gray-300">{label}</span>
              </label>
            ))}
          </div>

          {(searchQuery || selectedEnvironment !== 'all') && (
            <div className="flex justify-end mt-4">
              <button
                onClick={onResetFilters}
                className="flex items-center gap-2 px-3 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
                <span>Réinitialiser</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectMappingFilters;