import React from 'react';
import { Filter, Search, X } from 'lucide-react';

interface FeedbackFiltersProps {
  filters: {
    type: string;
    category: string;
    dateRange: string;
    onlyPrivate: boolean;
    search: string;
  };
  onFiltersChange: (filters: any) => void;
  onReset: () => void;
}

const FeedbackFilters: React.FC<FeedbackFiltersProps> = ({
  filters,
  onFiltersChange,
  onReset
}) => {
  return (
    <div className="flex flex-wrap gap-4 items-center">
      <div className="flex-1 min-w-[200px]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            className="w-full px-3 py-1.5 pl-9 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
          />
        </div>
      </div>

      <select
        value={filters.type}
        onChange={(e) => onFiltersChange({ ...filters, type: e.target.value })}
        className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
      >
        <option value="all">Tous les types</option>
        <option value="praise">Félicitations</option>
        <option value="suggestion">Suggestions</option>
        <option value="concern">Points d'attention</option>
      </select>

      <select
        value={filters.category}
        onChange={(e) => onFiltersChange({ ...filters, category: e.target.value })}
        className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
      >
        <option value="all">Toutes les catégories</option>
        <option value="performance">Performance</option>
        <option value="collaboration">Collaboration</option>
        <option value="innovation">Innovation</option>
        <option value="leadership">Leadership</option>
      </select>

      <select
        value={filters.dateRange}
        onChange={(e) => onFiltersChange({ ...filters, dateRange: e.target.value })}
        className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
      >
        <option value="all">Toutes les dates</option>
        <option value="today">Aujourd'hui</option>
        <option value="week">Cette semaine</option>
        <option value="month">Ce mois</option>
      </select>

      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
        <input
          type="checkbox"
          checked={filters.onlyPrivate}
          onChange={(e) => onFiltersChange({ ...filters, onlyPrivate: e.target.checked })}
          className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
        />
        Privés uniquement
      </label>

      {(filters.type !== 'all' || filters.category !== 'all' || filters.dateRange !== 'all' || 
        filters.onlyPrivate || filters.search) && (
        <button
          onClick={onReset}
          className="flex items-center gap-1 px-2 py-1 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
        >
          <X className="w-4 h-4" />
          Réinitialiser
        </button>
      )}
    </div>
  );
};

export default FeedbackFilters;