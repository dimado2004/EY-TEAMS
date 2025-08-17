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
  Eye,
  EyeOff
} from 'lucide-react';
import type { TeamMember } from '../../types/team';
import type { Product } from '../../types/product';
import type { Task } from '../../types/task';
import ProductFilterButtons from './ProductFilterButtons';

interface TaskFilters {
  status: 'all' | Task['status'];
  priority: 'all' | Task['priority'];
  assignee: string;
  product: string;
  dateRange: 'all' | 'today' | 'week' | 'overdue';
  search: string;
  showCompleted: boolean;
}

interface ModernTaskFiltersProps {
  filters: TaskFilters;
  teamMembers: TeamMember[];
  products: Product[];
  tasks?: Task[]; // Liste des tâches pour l'ordonnancement des produits
  onFiltersChange: (filters: TaskFilters) => void;
  onReset: () => void;
}

const ModernTaskFilters: React.FC<ModernTaskFiltersProps> = ({
  filters,
  teamMembers,
  products,
  tasks = [],
  onFiltersChange,
  onReset
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilterSection, setActiveFilterSection] = useState<'status' | 'priority' | 'assignee' | 'product' | 'dateRange' | null>(null);

  const statusOptions = [
    { value: 'all', label: 'Tous', icon: Eye, color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' },
    { value: 'todo', label: 'À faire', icon: Clock, color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' },
    { value: 'in-progress', label: 'En cours', icon: Clock, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
    { value: 'review', label: 'En revue', icon: Eye, color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' },
    { value: 'testing', label: 'En test', icon: CheckCircle, color: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' },
    { value: 'approved', label: 'Approuvé', icon: CheckCircle, color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
    { value: 'staging', label: 'Staging', icon: CheckCircle, color: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300' },
    { value: 'production', label: 'Production', icon: CheckCircle, color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300' },
    { value: 'done', label: 'Terminé', icon: CheckCircle, color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' }
  ];

  const priorityOptions = [
    { value: 'all', label: 'Toutes', icon: Flag, color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' },
    { value: 'low', label: 'Basse', icon: Flag, color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
    { value: 'medium', label: 'Moyenne', icon: Flag, color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' },
    { value: 'high', label: 'Haute', icon: Flag, color: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300' },
    { value: 'urgent', label: 'Urgente', icon: Flag, color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' }
  ];

  const dateRangeOptions = [
    { value: 'all', label: 'Toutes', icon: Calendar, color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' },
    { value: 'today', label: 'Aujourd\'hui', icon: Calendar, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
    { value: 'week', label: 'Cette semaine', icon: Calendar, color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
    { value: 'overdue', label: 'En retard', icon: Clock, color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' }
  ];

  const getFilterSectionIcon = (section: string) => {
    switch (section) {
      case 'status': return CheckCircle;
      case 'priority': return Flag;
      case 'assignee': return User;
      case 'product': return Filter;
      case 'dateRange': return Calendar;
      default: return Filter;
    }
  };

  const getFilterSectionLabel = (section: string) => {
    switch (section) {
      case 'status': return 'Statut';
      case 'priority': return 'Priorité';
      case 'assignee': return 'Assigné à';
      case 'product': return 'Produit';
      case 'dateRange': return 'Période';
      default: return 'Filtre';
    }
  };

  const getCurrentFilterValue = (section: string) => {
    switch (section) {
      case 'status': return statusOptions.find(opt => opt.value === filters.status)?.label || 'Tous';
      case 'priority': return priorityOptions.find(opt => opt.value === filters.priority)?.label || 'Toutes';
      case 'assignee': 
        if (filters.assignee === 'all') return 'Tous';
        const member = teamMembers.find(m => m.id === filters.assignee);
        return member?.name || 'Tous';
      case 'product':
        if (filters.product === 'all') return 'Tous';
        const product = products.find(p => p.id === filters.product);
        return product?.name || 'Tous';
      case 'dateRange': return dateRangeOptions.find(opt => opt.value === filters.dateRange)?.label || 'Toutes';
      default: return '';
    }
  };

  const toggleFilterSection = (section: 'status' | 'priority' | 'assignee' | 'product' | 'dateRange') => {
    setActiveFilterSection(activeFilterSection === section ? null : section);
  };

  const resetFilters = () => {
    onReset();
    setActiveFilterSection(null);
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
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder="Rechercher une tâche..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center justify-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <Filter className="w-4 h-4" />
          <span className="sm:inline">Filtres</span>
          {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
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
      {showFilters && (
        <div className="space-y-4">
          {/* Filtres rapides en boutons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Statut */}
            <div className="relative">
              <button
                onClick={() => toggleFilterSection('status')}
                className="w-full flex items-center justify-between p-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-700 dark:text-gray-300">Statut</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${activeFilterSection === 'status' ? 'rotate-180' : ''}`} />
              </button>
              
              {activeFilterSection === 'status' && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 p-2">
                  <div className="space-y-1">
                    {statusOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          onFiltersChange({ ...filters, status: option.value as TaskFilters['status'] });
                          setActiveFilterSection(null);
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                          filters.status === option.value
                            ? option.color
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <option.icon className="w-4 h-4" />
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Priorité */}
            <div className="relative">
              <button
                onClick={() => toggleFilterSection('priority')}
                className="w-full flex items-center justify-between p-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Flag className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-700 dark:text-gray-300">Priorité</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${activeFilterSection === 'priority' ? 'rotate-180' : ''}`} />
              </button>
              
              {activeFilterSection === 'priority' && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 p-2">
                  <div className="space-y-1">
                    {priorityOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          onFiltersChange({ ...filters, priority: option.value as TaskFilters['priority'] });
                          setActiveFilterSection(null);
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                          filters.priority === option.value
                            ? option.color
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <option.icon className="w-4 h-4" />
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Assigné à */}
            <div className="relative">
              <button
                onClick={() => toggleFilterSection('assignee')}
                className="w-full flex items-center justify-between p-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-700 dark:text-gray-300">Assigné à</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${activeFilterSection === 'assignee' ? 'rotate-180' : ''}`} />
              </button>
              
              {activeFilterSection === 'assignee' && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 p-2 max-h-60 overflow-y-auto">
                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        onFiltersChange({ ...filters, assignee: 'all' });
                        setActiveFilterSection(null);
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                        filters.assignee === 'all'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      Tous les membres
                    </button>
                    {teamMembers.map((member) => (
                      <button
                        key={member.id}
                        onClick={() => {
                          onFiltersChange({ ...filters, assignee: member.id });
                          setActiveFilterSection(null);
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                          filters.assignee === member.id
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <img src={member.avatar} alt={member.name} className="w-4 h-4 rounded-full" />
                        {member.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Produit */}
            <div className="relative">
              <button
                onClick={() => toggleFilterSection('product')}
                className="w-full flex items-center justify-between p-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-700 dark:text-gray-300">Produit</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${activeFilterSection === 'product' ? 'rotate-180' : ''}`} />
              </button>
              
              {activeFilterSection === 'product' && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 p-4 min-w-80">
                  <ProductFilterButtons
                    products={products}
                    selectedProductId={filters.product}
                    onProductChange={(productId) => {
                      onFiltersChange({ ...filters, product: productId });
                      setActiveFilterSection(null);
                    }}
                  />
                </div>
              )}
            </div>

            {/* Période */}
            <div className="relative">
              <button
                onClick={() => toggleFilterSection('dateRange')}
                className="w-full flex items-center justify-between p-3 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-700 dark:text-gray-300">Période</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${activeFilterSection === 'dateRange' ? 'rotate-180' : ''}`} />
              </button>
              
              {activeFilterSection === 'dateRange' && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 p-2">
                  <div className="space-y-1">
                    {dateRangeOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          onFiltersChange({ ...filters, dateRange: option.value as TaskFilters['dateRange'] });
                          setActiveFilterSection(null);
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                          filters.dateRange === option.value
                            ? option.color
                            : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <option.icon className="w-4 h-4" />
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Filtres supplémentaires */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.showCompleted}
                  onChange={(e) => onFiltersChange({ ...filters, showCompleted: e.target.checked })}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Afficher les tâches terminées
                </span>
              </label>
            </div>
            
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
      {(filters.status !== 'all' || filters.priority !== 'all' || filters.assignee !== 'all' || filters.product !== 'all' || filters.dateRange !== 'all') && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap gap-2">
            {filters.status !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 rounded-full">
                Statut: {getCurrentFilterValue('status')}
                <button
                  onClick={() => onFiltersChange({ ...filters, status: 'all' })}
                  className="ml-1 hover:text-blue-900 dark:hover:text-blue-100"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.priority !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 rounded-full">
                Priorité: {getCurrentFilterValue('priority')}
                <button
                  onClick={() => onFiltersChange({ ...filters, priority: 'all' })}
                  className="ml-1 hover:text-orange-900 dark:hover:text-orange-100"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.assignee !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 rounded-full">
                Assigné: {getCurrentFilterValue('assignee')}
                <button
                  onClick={() => onFiltersChange({ ...filters, assignee: 'all' })}
                  className="ml-1 hover:text-green-900 dark:hover:text-green-100"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.product !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 rounded-full">
                Produit: {getCurrentFilterValue('product')}
                <button
                  onClick={() => onFiltersChange({ ...filters, product: 'all' })}
                  className="ml-1 hover:text-purple-900 dark:hover:text-purple-100"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filters.dateRange !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300 rounded-full">
                Période: {getCurrentFilterValue('dateRange')}
                <button
                  onClick={() => onFiltersChange({ ...filters, dateRange: 'all' })}
                  className="ml-1 hover:text-yellow-900 dark:hover:text-yellow-100"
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

export default ModernTaskFilters;
