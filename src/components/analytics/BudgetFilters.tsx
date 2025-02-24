import React from 'react';
import { Filter, Search, X } from 'lucide-react';

interface BudgetFiltersProps {
  filters: {
    projectStatus: string[];
    priority: string[];
    teamMembers: string[];
    dateRange: {
      start: string;
      end: string;
    };
    search: string;
    budgetRange: {
      min: string;
      max: string;
    };
  };
  onFilterChange: (filters: any) => void;
  onReset: () => void;
  showFilters: boolean;
  onToggleFilters: () => void;
}

const BudgetFilters: React.FC<BudgetFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
  showFilters,
  onToggleFilters
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleFilters}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Filter className="w-4 h-4" />
            Filtres
          </button>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
              placeholder="Rechercher un projet..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="border-t border-gray-200 pt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Statut */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Statut
              </label>
              <select
                multiple
                value={filters.projectStatus}
                onChange={(e) => {
                  const values = Array.from(e.target.selectedOptions, option => option.value);
                  onFilterChange({ ...filters, projectStatus: values });
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="draft">Brouillon</option>
                <option value="planning">En planification</option>
                <option value="in_development">En développement</option>
                <option value="testing">En test</option>
                <option value="deployed">Déployé</option>
              </select>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Budget (k€)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.budgetRange.min}
                  onChange={(e) => onFilterChange({
                    ...filters,
                    budgetRange: { ...filters.budgetRange, min: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.budgetRange.max}
                  onChange={(e) => onFilterChange({
                    ...filters,
                    budgetRange: { ...filters.budgetRange, max: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Période */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Période
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => onFilterChange({
                    ...filters,
                    dateRange: { ...filters.dateRange, start: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => onFilterChange({
                    ...filters,
                    dateRange: { ...filters.dateRange, end: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Réinitialiser les filtres */}
          {(filters.projectStatus.length > 0 || filters.search || 
            filters.dateRange.start || filters.dateRange.end || 
            filters.budgetRange.min || filters.budgetRange.max) && (
            <div className="flex justify-end">
              <button
                onClick={onReset}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900"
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

export default BudgetFilters;