import React, { useState } from 'react';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import type { TeamMember } from '../../types/team';
import type { Product } from '../../types/product';
import type { Task } from '../../types/task';

interface TaskFilters {
  status: 'all' | Task['status'];
  priority: 'all' | Task['priority'];
  assignee: string;
  product: string;
  dateRange: 'all' | 'today' | 'week' | 'overdue';
  search: string;
  showCompleted: boolean;
}

interface TaskFiltersProps {
  filters: TaskFilters;
  teamMembers: TeamMember[];
  products: Product[];
  onFiltersChange: (filters: TaskFilters) => void;
  onReset: () => void;
}

const TaskFilters: React.FC<TaskFiltersProps> = ({
  filters,
  teamMembers,
  products,
  onFiltersChange,
  onReset
}) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 sm:p-4">
      {/* Barre de recherche et bouton filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder="Rechercher une tâche..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>
        </div>
        <button
          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          className="flex items-center justify-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <Filter className="w-4 h-4" />
          <span className="sm:inline">Filtres</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${showAdvancedFilters ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Filtres avancés */}
      {showAdvancedFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Statut */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Statut
              </label>
              <select
                value={filters.status}
                onChange={(e) => onFiltersChange({ 
                  ...filters, 
                  status: e.target.value as TaskFilters['status']
                })}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Tous les statuts</option>
                <option value="todo">À faire</option>
                <option value="in-progress">En cours</option>
                <option value="review">En revue</option>
                <option value="testing">En test</option>
                <option value="approved">Approuvé</option>
                <option value="staging">En staging</option>
                <option value="production">En production</option>
                <option value="done">Terminé</option>
              </select>
            </div>

            {/* Priorité */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Priorité
              </label>
              <select
                value={filters.priority}
                onChange={(e) => onFiltersChange({ 
                  ...filters, 
                  priority: e.target.value as TaskFilters['priority']
                })}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Toutes les priorités</option>
                <option value="low">Basse</option>
                <option value="medium">Moyenne</option>
                <option value="high">Haute</option>
                <option value="urgent">Urgente</option>
              </select>
            </div>

            {/* Assigné à */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Assigné à
              </label>
              <select
                value={filters.assignee}
                onChange={(e) => onFiltersChange({ ...filters, assignee: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Tous les membres</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Produit */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Produit
              </label>
              <select
                value={filters.product}
                onChange={(e) => onFiltersChange({ ...filters, product: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Tous les produits</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Deuxième ligne de filtres */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Période */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Période
              </label>
              <select
                value={filters.dateRange}
                onChange={(e) => onFiltersChange({ 
                  ...filters, 
                  dateRange: e.target.value as TaskFilters['dateRange']
                })}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Toutes les périodes</option>
                <option value="today">Aujourd'hui</option>
                <option value="week">Cette semaine</option>
                <option value="overdue">En retard</option>
              </select>
            </div>

            {/* Afficher les tâches terminées */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="showCompleted"
                checked={filters.showCompleted}
                onChange={(e) => onFiltersChange({ ...filters, showCompleted: e.target.checked })}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
              />
              <label
                htmlFor="showCompleted"
                className="text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Afficher les tâches terminées
              </label>
            </div>
          </div>

          {/* Bouton réinitialiser */}
          <div className="flex justify-end mt-4">
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
              <span className="sm:inline">Réinitialiser</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskFilters;