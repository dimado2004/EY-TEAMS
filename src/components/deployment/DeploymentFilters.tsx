import React, { useState } from 'react';
import { Search, Filter, X, ChevronUp, ChevronDown } from 'lucide-react';
import type { Deployment } from '../../types/deployment';
import type { Product } from '../../types/product';
import { DEPLOYMENT_STATUS_LABELS } from '../../types/deployment';

interface DeploymentFiltersProps {
  filters: {
    status: 'all' | Deployment['status'];
    environment: 'all' | 'staging' | 'production';
    product: string;
    search: string;
    dateRange: {
      start: string;
      end: string;
    };
  };
  products: Product[];
  onFiltersChange: (filters: any) => void;
  onReset: () => void;
}

const DeploymentFilters: React.FC<DeploymentFiltersProps> = ({
  filters,
  products,
  onFiltersChange,
  onReset
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-3 md:p-4">
      {/* Mobile: Search and filter toggle */}
      <div className="flex md:hidden items-center gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            placeholder="Rechercher..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white text-sm"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg"
        >
          <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
      </div>
      
      {/* Desktop: Full filter bar */}
      <div className="hidden md:flex md:flex-row gap-4 items-center">
        <div className="w-full md:w-auto flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder="Rechercher un déploiement..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={filters.status}
            onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">Tous les statuts</option>
            {Object.entries(DEPLOYMENT_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          
          <select
            value={filters.environment}
            onChange={(e) => onFiltersChange({ ...filters, environment: e.target.value })}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">Tous les environnements</option>
            <option value="staging">Pré-production</option>
            <option value="production">Production</option>
          </select>
          
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
          >
            <Filter className="w-4 h-4" />
            {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile: Expanded filters */}
      {showFilters && (
        <div className="md:hidden mt-3 space-y-3 border-t border-gray-200 dark:border-gray-700 pt-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Statut</label>
            <select
              value={filters.status}
              onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">Tous les statuts</option>
              {Object.entries(DEPLOYMENT_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Environnement</label>
            <select
              value={filters.environment}
              onChange={(e) => onFiltersChange({ ...filters, environment: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">Tous les environnements</option>
              <option value="staging">Pré-production</option>
              <option value="production">Production</option>
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Produit</label>
            <select
              value={filters.product}
              onChange={(e) => onFiltersChange({ ...filters, product: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">Tous les produits</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Date début</label>
              <input
                type="date"
                value={filters.dateRange.start}
                onChange={(e) => onFiltersChange({
                  ...filters,
                  dateRange: {
                    ...filters.dateRange,
                    start: e.target.value
                  }
                })}
                className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Date fin</label>
              <input
                type="date"
                value={filters.dateRange.end}
                onChange={(e) => onFiltersChange({
                  ...filters,
                  dateRange: {
                    ...filters.dateRange,
                    end: e.target.value
                  }
                })}
                className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
          
          {/* Reset button */}
          <div className="flex justify-end mt-3">
            <button
              onClick={onReset}
              className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              <X className="w-3 h-3" />
              Réinitialiser
            </button>
          </div>
        </div>
      )}

      {/* Desktop: Advanced filters panel */}
      {showAdvanced && (
        <div className="hidden md:block mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Produit
              </label>
              <select
                value={filters.product}
                onChange={(e) => onFiltersChange({ ...filters, product: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Tous les produits</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Date de début
              </label>
              <input
                type="date"
                value={filters.dateRange.start}
                onChange={(e) => onFiltersChange({
                  ...filters,
                  dateRange: {
                    ...filters.dateRange,
                    start: e.target.value
                  }
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Date de fin
              </label>
              <input
                type="date"
                value={filters.dateRange.end}
                onChange={(e) => onFiltersChange({
                  ...filters,
                  dateRange: {
                    ...filters.dateRange,
                    end: e.target.value
                  }
                })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
          
          {/* Reset filters button */}
          <div className="flex justify-end">
            <button
              onClick={onReset}
              className="flex items-center gap-1 px-3 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
              Réinitialiser les filtres
            </button>
          </div>
        </div>
      )}

      {/* Active filter indicators - shown when at least one filter is active */}
      {(filters.status !== 'all' || filters.environment !== 'all' || filters.product !== 'all' || 
        filters.dateRange.start || filters.dateRange.end || filters.search) && (
        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          {filters.status !== 'all' && (
            <div className="flex items-center gap-1 px-2 py-1 text-xs bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300 rounded-full">
              <span>Statut: {DEPLOYMENT_STATUS_LABELS[filters.status as Deployment['status']]}</span>
              <button onClick={() => onFiltersChange({...filters, status: 'all'})}>
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          {filters.environment !== 'all' && (
            <div className="flex items-center gap-1 px-2 py-1 text-xs bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300 rounded-full">
              <span>Env: {filters.environment === 'production' ? 'Production' : 'Pré-production'}</span>
              <button onClick={() => onFiltersChange({...filters, environment: 'all'})}>
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          {filters.product !== 'all' && (
            <div className="flex items-center gap-1 px-2 py-1 text-xs bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300 rounded-full">
              <span>Produit: {products.find(p => p.id === filters.product)?.name || filters.product}</span>
              <button onClick={() => onFiltersChange({...filters, product: 'all'})}>
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          {filters.search && (
            <div className="flex items-center gap-1 px-2 py-1 text-xs bg-teal-100 dark:bg-teal-900/30 text-teal-800 dark:text-teal-300 rounded-full">
              <span>Recherche: {filters.search}</span>
              <button onClick={() => onFiltersChange({...filters, search: ''})}>
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          <button
            onClick={onReset}
            className="text-xs text-teal-700 dark:text-teal-300 hover:underline ml-auto"
          >
            Effacer tous les filtres
          </button>
        </div>
      )}
    </div>
  );
};

export default DeploymentFilters;