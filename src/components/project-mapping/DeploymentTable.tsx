import React, { useState } from 'react';
import { 
  ExternalLink, 
  Edit, 
  GitBranch, 
  Calendar, 
  Globe, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  ChevronDown,
  ChevronRight,
  Package,
  Users,
  Tag
} from 'lucide-react';
import type { Product } from '../../types/product';
import { ENVIRONMENT_LABELS, ENVIRONMENT_COLORS } from '../../types/product';
import ExportButtons from './ExportButtons';

interface DeploymentTableProps {
  products: Product[];
  isViewer: boolean;
  showDependencies: boolean;
  onEditDeployment: (product: Product) => void;
  onEditDependencies: (product: Product) => void;
}

interface DeploymentInfo {
  environment: string;
  label: string;
  url?: string;
  lastDeployment?: string;
  status: 'deployed' | 'not-deployed' | 'error';
}

const DeploymentTable: React.FC<DeploymentTableProps> = ({
  products,
  isViewer,
  showDependencies,
  onEditDeployment,
  onEditDependencies
}) => {
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(new Set());
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Product | 'deploymentCount';
    direction: 'asc' | 'desc';
  }>({ key: 'name', direction: 'asc' });

  // Get all possible environments from all products
  const getAllEnvironments = (): string[] => {
    const environments = new Set<string>();
    products.forEach(product => {
      if (product.metadata?.deployments) {
        Object.keys(product.metadata.deployments).forEach(env => {
          environments.add(env);
        });
      }
    });
    return Array.from(environments).sort();
  };

  const environments = getAllEnvironments();

  // Get deployment info for a product and environment
  const getDeploymentInfo = (product: Product, environment: string): DeploymentInfo => {
    const deployment = product.metadata?.deployments?.[environment];
    const label = ENVIRONMENT_LABELS[environment as keyof typeof ENVIRONMENT_LABELS] || environment;
    
    if (!deployment) {
      return {
        environment,
        label,
        status: 'not-deployed'
      };
    }

    return {
      environment,
      label,
      url: deployment.url,
      lastDeployment: deployment.lastDeployment,
      status: deployment.url ? 'deployed' : 'error'
    };
  };

  // Count deployments for a product
  const getDeploymentCount = (product: Product): number => {
    if (!product.metadata?.deployments) return 0;
    return Object.values(product.metadata.deployments).filter(d => d?.url).length;
  };

  // Sort products
  const sortedProducts = [...products].sort((a, b) => {
    let aValue: any = a[sortConfig.key];
    let bValue: any = b[sortConfig.key];

    if (sortConfig.key === 'deploymentCount') {
      aValue = getDeploymentCount(a);
      bValue = getDeploymentCount(b);
    }

    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const handleSort = (key: keyof Product | 'deploymentCount') => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const toggleProductExpansion = (productId: string) => {
    const newExpanded = new Set(expandedProducts);
    if (newExpanded.has(productId)) {
      newExpanded.delete(productId);
    } else {
      newExpanded.add(productId);
    }
    setExpandedProducts(newExpanded);
  };

  const getStatusIcon = (status: DeploymentInfo['status']) => {
    switch (status) {
      case 'deployed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'not-deployed':
        return <Clock className="w-4 h-4 text-gray-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusText = (status: DeploymentInfo['status']) => {
    switch (status) {
      case 'deployed':
        return 'Déployé';
      case 'error':
        return 'Erreur';
      case 'not-deployed':
        return 'Non déployé';
      default:
        return 'Non déployé';
    }
  };

  const SortableHeader: React.FC<{
    children: React.ReactNode;
    sortKey: keyof Product | 'deploymentCount';
    currentSort: typeof sortConfig;
  }> = ({ children, sortKey, currentSort }) => (
    <button
      onClick={() => handleSort(sortKey)}
      className="flex items-center gap-1 font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
    >
      {children}
      {currentSort.key === sortKey && (
        <span className="text-blue-500">
          {currentSort.direction === 'asc' ? '↑' : '↓'}
        </span>
      )}
    </button>
  );

  return (
    <div className="space-y-4">
      {/* Export Actions */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {products.length} projet{products.length > 1 ? 's' : ''} • {environments.length} environnement{environments.length > 1 ? 's' : ''}
        </div>
        <ExportButtons 
          products={products}
          filteredProducts={products}
          title="Tableau des Déploiements par Environnement"
          showDropdown={false}
        />
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700">
            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
              <SortableHeader sortKey="name" currentSort={sortConfig}>
                Projet
              </SortableHeader>
            </th>
            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
              <SortableHeader sortKey="deploymentCount" currentSort={sortConfig}>
                Déploiements
              </SortableHeader>
            </th>
            {environments.map(env => (
              <th key={env} className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  {ENVIRONMENT_LABELS[env as keyof typeof ENVIRONMENT_LABELS] || env}
                </div>
              </th>
            ))}
            {showDependencies && (
              <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                Dépendances
              </th>
            )}
            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedProducts.map(product => {
            const isExpanded = expandedProducts.has(product.id);
            const deploymentCount = getDeploymentCount(product);
            const dependenciesIn = product.metadata?.dependencies_in?.length || 0;
            const dependenciesOut = product.metadata?.dependencies_out?.length || 0;

            return (
              <React.Fragment key={product.id}>
                {/* Main row */}
                <tr className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleProductExpansion(product.id)}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-gray-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-500" />
                        )}
                      </button>
                      <div className="flex items-center gap-2">
                        <Package className="w-5 h-5 text-blue-500" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {product.name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {product.description}
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <GitBranch className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {deploymentCount}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        / {environments.length}
                      </div>
                    </div>
                  </td>

                  {environments.map(env => {
                    const deployment = getDeploymentInfo(product, env);
                    return (
                      <td key={env} className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(deployment.status)}
                          <div className="flex flex-col">
                            <span className="text-sm text-gray-900 dark:text-white">
                              {getStatusText(deployment.status)}
                            </span>
                            {deployment.url && (
                              <a
                                href={deployment.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Voir
                              </a>
                            )}
                            {deployment.lastDeployment && (
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {new Date(deployment.lastDeployment).toLocaleDateString('fr-FR')}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                    );
                  })}

                  {showDependencies && (
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-900 dark:text-white">
                            {dependenciesIn + dependenciesOut}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          ({dependenciesIn} in, {dependenciesOut} out)
                        </div>
                      </div>
                    </td>
                  )}

                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onEditDeployment(product)}
                        className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        title="Modifier les déploiements"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {showDependencies && (
                        <button
                          onClick={() => onEditDependencies(product)}
                          className="p-2 text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition-colors"
                          title="Modifier les dépendances"
                        >
                          <GitBranch className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>

                {/* Expanded details row */}
                {isExpanded && (
                  <tr className="bg-gray-50 dark:bg-gray-800/50">
                    <td colSpan={environments.length + (showDependencies ? 4 : 3)} className="py-4 px-4">
                      <div className="space-y-4">
                        {/* Product details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div className="bg-white dark:bg-gray-700 rounded-lg p-3">
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                              <Tag className="w-4 h-4" />
                              Informations
                            </h4>
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Catégorie:</span>
                                <span className="text-gray-900 dark:text-white">{product.category || 'Non définie'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Créé le:</span>
                                <span className="text-gray-900 dark:text-white">
                                  {product.createdAt?.toDate?.()?.toLocaleDateString('fr-FR') || 'N/A'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {showDependencies && (
                            <div className="bg-white dark:bg-gray-700 rounded-lg p-3">
                              <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                <GitBranch className="w-4 h-4" />
                                Dépendances
                              </h4>
                              <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-gray-500 dark:text-gray-400">Dépendances entrantes:</span>
                                  <span className="text-gray-900 dark:text-white">{dependenciesIn}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-500 dark:text-gray-400">Dépendances sortantes:</span>
                                  <span className="text-gray-900 dark:text-white">{dependenciesOut}</span>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="bg-white dark:bg-gray-700 rounded-lg p-3">
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                              <Globe className="w-4 h-4" />
                              Environnements
                            </h4>
                            <div className="space-y-1 text-sm">
                              {environments.map(env => {
                                const deployment = getDeploymentInfo(product, env);
                                return (
                                  <div key={env} className="flex justify-between items-center">
                                    <span className="text-gray-500 dark:text-gray-400">
                                      {deployment.label}:
                                    </span>
                                    <div className="flex items-center gap-1">
                                      {getStatusIcon(deployment.status)}
                                      <span className="text-xs">
                                        {getStatusText(deployment.status)}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
      </div>
    </div>
  );
};

export default DeploymentTable;
