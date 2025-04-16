import React from 'react';
import { Filter, Search, ChevronUp, ChevronDown } from 'lucide-react';
import { Product } from '../../types/product';

interface TaskForceFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filters: {
    showCompleted: boolean;
    showInProgress: boolean;
    showTodo: boolean;
    priority: 'all' | 'high' | 'medium' | 'low';
    product: string; // Filter by product
  };
  products: Product[]; // List of products
  onFiltersChange: (filters: any) => void;
  showMobileFilters: boolean;
  onToggleMobileFilters: () => void;
}

const TaskForceFilters: React.FC<TaskForceFiltersProps> = ({
  searchQuery,
  onSearchChange,
  filters,
  products,
  onFiltersChange,
  showMobileFilters,
  onToggleMobileFilters
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="w-full">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Rechercher une tâche urgente..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        {/* Mobile filter toggle */}
        <div className="sm:hidden">
          <button
            onClick={onToggleMobileFilters}
            className="flex items-center justify-between w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg"
          >
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              <span>Filtres</span>
            </div>
            {showMobileFilters ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Filter buttons - hidden on mobile unless expanded */}
        <div className={`flex flex-wrap gap-2 ${showMobileFilters ? 'block' : 'hidden sm:flex'}`}>
          <button
            onClick={() => onFiltersChange({...filters, showTodo: !filters.showTodo})}
            className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm ${
              filters.showTodo
                ? 'bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-white'
                : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
            }`}
          >
            À faire
          </button>
          <button
            onClick={() => onFiltersChange({...filters, showInProgress: !filters.showInProgress})}
            className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm ${
              filters.showInProgress
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
            }`}
          >
            En cours
          </button>
          <button
            onClick={() => onFiltersChange({...filters, showCompleted: !filters.showCompleted})}
            className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm ${
              filters.showCompleted
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
            }`}
          >
            Terminées
          </button>

          <select
            value={filters.priority}
            onChange={(e) => onFiltersChange({...filters, priority: e.target.value as 'all' | 'high' | 'medium' | 'low'})}
            className="px-2 py-1 sm:px-3 sm:py-1.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-xs sm:text-sm"
          >
            <option value="all">Toutes les priorités</option>
            <option value="high">Haute priorité</option>
            <option value="medium">Priorité moyenne</option>
            <option value="low">Basse priorité</option>
          </select>

          <select
            value={filters.product}
            onChange={(e) => onFiltersChange({...filters, product: e.target.value})}
            className="px-2 py-1 sm:px-3 sm:py-1.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-xs sm:text-sm"
          >
            <option value="all">Tous les produits</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>{product.name}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default TaskForceFilters;