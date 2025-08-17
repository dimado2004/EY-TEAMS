import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  X, 
  ChevronDown, 
  ChevronUp,
  Calendar,
  User,
  Flag,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';
import type { Product } from '../../types/product';
import ProductFilterButtons from '../tasks/ProductFilterButtons';

interface TaskForceFilters {
  showCompleted: boolean;
  showInProgress: boolean;
  showTodo: boolean;
  priority: 'all' | 'high' | 'medium' | 'low';
  product: string;
}

interface ModernTaskForceFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filters: TaskForceFilters;
  products: Product[];
  tasks?: Task[]; // Liste des tâches pour l'ordonnancement des produits
  onFiltersChange: (filters: TaskForceFilters) => void;
  showMobileFilters: boolean;
  onToggleMobileFilters: () => void;
}

const ModernTaskForceFilters: React.FC<ModernTaskForceFiltersProps> = ({
  searchQuery,
  onSearchChange,
  filters,
  products,
  tasks = [],
  onFiltersChange,
  showMobileFilters,
  onToggleMobileFilters
}) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const priorityOptions = [
    { value: 'all', label: 'Toutes', icon: Flag, color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' },
    { value: 'high', label: 'Haute', icon: Flag, color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
    { value: 'medium', label: 'Moyenne', icon: Flag, color: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300' },
    { value: 'low', label: 'Basse', icon: Flag, color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' }
  ];

  const statusOptions = [
    { 
      value: 'todo', 
      label: 'À faire', 
      icon: Clock, 
      color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
      active: filters.showTodo
    },
    { 
      value: 'inProgress', 
      label: 'En cours', 
      icon: CheckCircle, 
      color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      active: filters.showInProgress
    },
    { 
      value: 'completed', 
      label: 'Terminées', 
      icon: CheckCircle, 
      color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
      active: filters.showCompleted
    }
  ];

  const resetFilters = () => {
    onFiltersChange({
      showCompleted: false,
      showInProgress: true,
      showTodo: true,
      priority: 'all',
      product: 'all'
    });
  };

  const toggleStatusFilter = (status: 'todo' | 'inProgress' | 'completed') => {
    const newFilters = { ...filters };
    switch (status) {
      case 'todo':
        newFilters.showTodo = !filters.showTodo;
        break;
      case 'inProgress':
        newFilters.showInProgress = !filters.showInProgress;
        break;
      case 'completed':
        newFilters.showCompleted = !filters.showCompleted;
        break;
    }
    onFiltersChange(newFilters);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      {/* Barre de recherche principale */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Rechercher une tâche urgente..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>
        </div>
        <button
          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          className="flex items-center justify-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <Filter className="w-4 h-4" />
          <span className="sm:inline">Filtres</span>
          {showAdvancedFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Filtres produits directement visibles */}
      <div className="mb-4">
        <ProductFilterButtons
          products={products}
          tasks={tasks}
          selectedProductId={filters.product}
          onProductChange={(productId) => onFiltersChange({ ...filters, product: productId })}
        />
      </div>

      {/* Filtres avancés */}
      {showAdvancedFilters && (
        <div className="space-y-4">
          {/* Filtres de statut */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Statut des tâches
            </h3>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => toggleStatusFilter(option.value as 'todo' | 'inProgress' | 'completed')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-200 hover:scale-105 ${
                    option.active
                      ? `${option.color} shadow-md ring-2 ring-offset-2 ring-red-500 dark:ring-offset-gray-800`
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <option.icon className="w-4 h-4" />
                  <span className={`text-sm font-medium ${
                    option.active
                      ? 'text-current'
                      : 'text-gray-900 dark:text-white'
                  }`}>
                    {option.label}
                  </span>
                  {option.active && (
                    <div className="w-2 h-2 rounded-full bg-current"></div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Filtre de priorité */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <Flag className="w-4 h-4" />
              Priorité
            </h3>
            <div className="flex flex-wrap gap-2">
              {priorityOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => onFiltersChange({ ...filters, priority: option.value as TaskForceFilters['priority'] })}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-200 hover:scale-105 ${
                    filters.priority === option.value
                      ? `${option.color} shadow-md ring-2 ring-offset-2 ring-red-500 dark:ring-offset-gray-800`
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <option.icon className="w-4 h-4" />
                  <span className={`text-sm font-medium ${
                    filters.priority === option.value
                      ? 'text-current'
                      : 'text-gray-900 dark:text-white'
                  }`}>
                    {option.label}
                  </span>
                  {filters.priority === option.value && (
                    <div className="w-2 h-2 rounded-full bg-current"></div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Bouton réinitialiser */}
          <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={resetFilters}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
              Réinitialiser
            </button>
          </div>
        </div>
      )}

      {/* Indicateurs de filtres actifs */}
      {(filters.priority !== 'all' || filters.product !== 'all' || !filters.showTodo || !filters.showInProgress || filters.showCompleted) && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap gap-2">
            {filters.priority !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 rounded-full">
                Priorité: {priorityOptions.find(opt => opt.value === filters.priority)?.label}
                <button
                  onClick={() => onFiltersChange({ ...filters, priority: 'all' })}
                  className="ml-1 hover:text-orange-900 dark:hover:text-orange-100"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.product !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 rounded-full">
                Produit: {products.find(p => p.id === filters.product)?.name || 'Inconnu'}
                <button
                  onClick={() => onFiltersChange({ ...filters, product: 'all' })}
                  className="ml-1 hover:text-purple-900 dark:hover:text-purple-100"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {!filters.showTodo && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 rounded-full">
                À faire masqué
                <button
                  onClick={() => onFiltersChange({ ...filters, showTodo: true })}
                  className="ml-1 hover:text-gray-900 dark:hover:text-gray-100"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {!filters.showInProgress && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 rounded-full">
                En cours masqué
                <button
                  onClick={() => onFiltersChange({ ...filters, showInProgress: true })}
                  className="ml-1 hover:text-blue-900 dark:hover:text-blue-100"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.showCompleted && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 rounded-full">
                Terminées affichées
                <button
                  onClick={() => onFiltersChange({ ...filters, showCompleted: false })}
                  className="ml-1 hover:text-green-900 dark:hover:text-green-100"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ModernTaskForceFilters;
