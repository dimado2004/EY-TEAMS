import React from 'react';
import { Filter, Search, X } from 'lucide-react';

interface AttendanceFiltersProps {
  filters: {
    department: string;
    workMode: 'all' | 'office' | 'remote' | 'off';
    status: 'all' | 'present' | 'absent';
    search: string;
    role: string;
    team: string;
    dateRange: {
      start: string;
      end: string;
    };
  };
  showFilters: boolean;
  onFiltersChange: (filters: any) => void;
  onToggleFilters: () => void;
  onReset: () => void;
}

const AttendanceFilters: React.FC<AttendanceFiltersProps> = ({
  filters,
  showFilters,
  onFiltersChange,
  onToggleFilters,
  onReset
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleFilters}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <Filter className="w-4 h-4" />
            Filtres
          </button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder="Rechercher un utilisateur..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Mode de travail
              </label>
              <select
                value={filters.workMode}
                onChange={(e) => onFiltersChange({ 
                  ...filters, 
                  workMode: e.target.value as typeof filters.workMode 
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Tous les modes</option>
                <option value="office">Bureau</option>
                <option value="remote">Télétravail</option>
                <option value="off">Absent</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Rôle
              </label>
              <select
                value={filters.role}
                onChange={(e) => onFiltersChange({ ...filters, role: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Tous les rôles</option>
                <option value="developer">Développeur</option>
                <option value="designer">Designer</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
                <option value="superadmin">Super Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Équipe
              </label>
              <select
                value={filters.team}
                onChange={(e) => onFiltersChange({ ...filters, team: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Toutes les équipes</option>
                <option value="team1">Équipe 1</option>
                <option value="team2">Équipe 2</option>
                <option value="team3">Équipe 3</option>
              </select>
            </div>
          </div>

          {/* Réinitialiser les filtres */}
          {(filters.workMode !== 'all' || filters.role !== 'all' || filters.team !== 'all' || 
            filters.dateRange.start || filters.dateRange.end || filters.search) && (
            <div className="flex justify-end">
              <button
                onClick={onReset}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
                Réinitialiser les filtres
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AttendanceFilters;