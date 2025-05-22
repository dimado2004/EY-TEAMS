import React, { useState, useEffect } from 'react';
import { Map, Package, ExternalLink, Filter, Search, X, Share, ChevronUp, ChevronDown, ArrowRight, Settings, Workflow, Edit, Pencil } from 'lucide-react';
import { productService } from '../services/productService';
import type { Product } from '../types/product';
import { ENVIRONMENT_LABELS, ENVIRONMENT_COLORS, PRODUCT_STATUS_COLORS, PRODUCT_STATUS_LABELS } from '../types/product';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import EditDeploymentModal from './modals/EditDeploymentModal';
import EditDependenciesModal from './modals/EditDependenciesModal';
import { useAuth } from '../contexts/AuthContext';

const ProjectMapping: React.FC = () => {
  const { userProfile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEnvironment, setSelectedEnvironment] = useState<'all' | keyof typeof ENVIRONMENT_LABELS>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showDependencies, setShowDependencies] = useState(true);
  
  // États pour les modales
  const [editDeploymentProduct, setEditDeploymentProduct] = useState<Product | null>(null);
  const [editDependenciesProduct, setEditDependenciesProduct] = useState<Product | null>(null);
  
  const isViewer = userProfile?.role === 'viewer';
  
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const productsData = await productService.getAllProducts();
      setProducts(productsData);
      setError(null);
    } catch (err) {
      console.error('Error loading products data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Filter products based on search and selected environment
  const filteredProducts = products.filter(product => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (
        !product.name.toLowerCase().includes(query) &&
        !product.description.toLowerCase().includes(query) &&
        !product.category?.toLowerCase().includes(query)
      ) {
        return false;
      }
    }

    if (selectedEnvironment !== 'all') {
      // Check if the product has deployment info for the selected environment
      return product.metadata?.deployments?.[selectedEnvironment];
    }

    return true;
  });

  const getProductById = (id: string) => {
    return products.find(product => product.id === id);
  };

  if (loading) {
    return <LoadingState message="Chargement des données de cartographie..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Map className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Cartographie des Projets</h2>
              <p className="text-blue-100 dark:text-blue-200">Visualisation des déploiements et dépendances</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {Object.entries(ENVIRONMENT_LABELS).map(([key, label]) => (
            <div 
              key={key}
              className={`bg-white/10 dark:bg-white/5 rounded-lg p-4 cursor-pointer ${
                selectedEnvironment === key ? 'ring-2 ring-white' : ''
              }`}
              onClick={() => setSelectedEnvironment(selectedEnvironment === key ? 'all' : key as keyof typeof ENVIRONMENT_LABELS)}
            >
              <div className="text-lg mb-1">{label}</div>
              <div className="text-3xl font-bold">
                {products.filter(p => p.metadata?.deployments?.[key as keyof typeof ENVIRONMENT_LABELS]).length}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un projet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
              />
            </div>
          </div>
          
          <button
            className="flex items-center gap-2 px-3 py-2 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="w-4 h-4" />
            <span>Filtres</span>
            {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          <button
            className={`flex items-center gap-2 px-3 py-2 ${
              showDependencies 
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' 
                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
            } rounded-lg`}
            onClick={() => setShowDependencies(!showDependencies)}
          >
            <Share className="w-4 h-4" />
            <span>Dépendances</span>
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Object.entries(ENVIRONMENT_LABELS).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedEnvironment === 'all' || selectedEnvironment === key}
                    onChange={() => {
                      if (selectedEnvironment === key) {
                        setSelectedEnvironment('all');
                      } else {
                        setSelectedEnvironment(key as keyof typeof ENVIRONMENT_LABELS);
                      }
                    }}
                    className="rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 dark:bg-gray-700"
                  />
                  <span className="text-gray-700 dark:text-gray-300">{label}</span>
                </label>
              ))}
            </div>

            {searchQuery || selectedEnvironment !== 'all' ? (
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedEnvironment('all');
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                  <span>Réinitialiser</span>
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Mapping Visualization */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Déploiement par Environnement
        </h3>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Map className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Aucun projet ne correspond à vos critères de recherche</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredProducts.map(product => (
              <div 
                key={product.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                      <Package className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{product.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {product.category || 'Aucune catégorie'} • {PRODUCT_STATUS_LABELS[product.status]}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${PRODUCT_STATUS_COLORS[product.status].bg} ${PRODUCT_STATUS_COLORS[product.status].text}`}>
                      {PRODUCT_STATUS_LABELS[product.status]}
                    </span>
                    
                    {!isViewer && (
                      <>
                        <button 
                          onClick={() => setEditDeploymentProduct(product)}
                          className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded-full"
                          title="Modifier les déploiements"
                        >
                          <Workflow className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => setEditDependenciesProduct(product)}
                          className="p-1 text-gray-400 hover:text-purple-600 dark:text-gray-500 dark:hover:text-purple-400 rounded-full"
                          title="Modifier les dépendances"
                        >
                          <Share className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Environment Deployment Status */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                  {Object.entries(ENVIRONMENT_LABELS).map(([env, label]) => {
                    const envKey = env as keyof typeof ENVIRONMENT_LABELS;
                    const deployment = product.metadata?.deployments?.[envKey];
                    
                    return (
                      <div 
                        key={env}
                        className={`p-3 rounded-lg border ${
                          deployment 
                            ? `${ENVIRONMENT_COLORS[envKey].bg} border-${env.toLowerCase()}-200 dark:border-${env.toLowerCase()}-800` 
                            : 'bg-gray-50 dark:bg-gray-700/30 border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-sm text-gray-900 dark:text-white">{label}</div>
                          <div className={`w-2 h-2 rounded-full ${
                            deployment?.status === 'active' 
                              ? 'bg-green-500' 
                              : 'bg-gray-300 dark:bg-gray-600'
                          }`}></div>
                        </div>
                        {deployment ? (
                          <div>
                            <div className="text-sm text-gray-800 dark:text-gray-200 truncate">
                              {deployment.version || 'N/A'}
                            </div>
                            {deployment.url && (
                              <a 
                                href={deployment.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="mt-1 flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Ouvrir</span>
                              </a>
                            )}
                          </div>
                        ) : (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Non déployé
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                
                {/* Dependencies Section */}
                {showDependencies && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Dépend de:
                        </h5>
                        {product.metadata?.dependencies_in && product.metadata.dependencies_in.length > 0 ? (
                          <div className="space-y-2">
                            {product.metadata.dependencies_in.map(depId => {
                              const depProduct = getProductById(depId);
                              return depProduct ? (
                                <div key={depId} className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                  <Package className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                  <span className="text-sm text-blue-800 dark:text-blue-300">
                                    {depProduct.name}
                                  </span>
                                </div>
                              ) : null;
                            })}
                          </div>
                        ) : (
                          <div className="p-2 text-gray-500 dark:text-gray-400 text-sm">
                            Aucune dépendance entrante
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Utilisé par:
                        </h5>
                        {product.metadata?.dependencies_out && product.metadata.dependencies_out.length > 0 ? (
                          <div className="space-y-2">
                            {product.metadata.dependencies_out.map(depId => {
                              const depProduct = getProductById(depId);
                              return depProduct ? (
                                <div key={depId} className="flex items-center gap-2 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                  <ArrowRight className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                  <span className="text-sm text-purple-800 dark:text-purple-300">
                                    {depProduct.name}
                                  </span>
                                </div>
                              ) : null;
                            })}
                          </div>
                        ) : (
                          <div className="p-2 text-gray-500 dark:text-gray-400 text-sm">
                            Aucune dépendance sortante
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Modales */}
      {editDeploymentProduct && (
        <EditDeploymentModal
          product={editDeploymentProduct}
          onClose={() => setEditDeploymentProduct(null)}
          onSuccess={loadData}
        />
      )}
      
      {editDependenciesProduct && (
        <EditDependenciesModal
          product={editDependenciesProduct}
          allProducts={products}
          onClose={() => setEditDependenciesProduct(null)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};

export default ProjectMapping;
