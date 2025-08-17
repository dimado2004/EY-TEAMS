import React, { useState, useEffect, useRef } from 'react';
import { productService } from '../services/productService';
import type { Product } from '../types/product';
import { ENVIRONMENT_LABELS, ENVIRONMENT_COLORS } from '../types/product';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import EditDeploymentModal from './modals/EditDeploymentModal';
import EditDependenciesModal from './modals/EditDependenciesModal';
import { useAuth } from '../contexts/AuthContext';

import { 
  ProjectMappingHeader, 
  ProjectMappingFilters, 
  ProductDeploymentCard,
  SchematicView,
  ViewControls,
  DeploymentTable
} from './project-mapping';

const ProjectMapping: React.FC = () => {
  const { userProfile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEnvironment, setSelectedEnvironment] = useState<'all' | keyof typeof ENVIRONMENT_LABELS>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showDependencies, setShowDependencies] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'schematic' | 'table'>('list');
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // États pour les modales
  const [editDeploymentProduct, setEditDeploymentProduct] = useState<Product | null>(null);
  const [editDependenciesProduct, setEditDependenciesProduct] = useState<Product | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const isViewer = userProfile?.role === 'viewer';
  
  useEffect(() => {
    loadData();
  }, []);
  
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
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

  // Calculate stats for header
  const stats = {
    totalProducts: products.length,
    deployedProducts: products.filter(p => 
      p.metadata?.deployments && Object.values(p.metadata.deployments).some(d => d?.url)
    ).length,
    environmentsUsed: products.reduce((count, p) => {
      if (p.metadata?.deployments) {
        const envs = Object.keys(p.metadata.deployments).filter(key => 
          p.metadata?.deployments?.[key as keyof typeof ENVIRONMENT_LABELS]?.url
        );
        return count + envs.length;
      }
      return count;
    }, 0),
    dependenciesCount: products.reduce((count, p) => {
      const inCount = p.metadata?.dependencies_in?.length || 0;
      const outCount = p.metadata?.dependencies_out?.length || 0;
      return count + inCount + outCount;
    }, 0)
  };
  
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen()
        .catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
      document.exitFullscreen()
        .catch(err => {
          console.error(`Error attempting to exit fullscreen: ${err.message}`);
        });
    }
  };

  if (loading) {
    return <LoadingState message="Chargement des données de cartographie..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6" ref={containerRef}>
      {/* Header */}
      <ProjectMappingHeader 
        totalProducts={stats.totalProducts}
        deployedProducts={stats.deployedProducts}
        environmentsUsed={stats.environmentsUsed}
        dependenciesCount={stats.dependenciesCount}
        showDependencies={showDependencies}
        onToggleDependencies={() => setShowDependencies(!showDependencies)}
        products={products}
        filteredProducts={filteredProducts}
      />

      <div className="flex justify-between items-center">
        <ProjectMappingFilters 
          selectedEnvironment={selectedEnvironment}
          searchQuery={searchQuery}
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
          onSelectEnvironment={setSelectedEnvironment}
          onSearchChange={setSearchQuery}
          onResetFilters={() => {
            setSearchQuery('');
            setSelectedEnvironment('all');
          }}
        />
        
        <ViewControls 
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      </div>

      {/* Mapping Visualization */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          {viewMode === 'list' ? 'Déploiement par Environnement' : 
           viewMode === 'table' ? 'Tableau des Déploiements' : 
           'Vue Schématique des Projets'}
        </h3>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
              <span className="text-gray-400 dark:text-gray-500">0</span>
            </div>
            <p className="text-gray-500 dark:text-gray-400 mt-4">Aucun projet ne correspond à vos critères de recherche</p>
          </div>
        ) : viewMode === 'list' ? (
          <div className="grid grid-cols-1 gap-6">
            {filteredProducts.map(product => {
              // Get dependencies
              const dependenciesIn = product.metadata?.dependencies_in
                ? product.metadata.dependencies_in
                    .map(id => getProductById(id))
                    .filter(Boolean) as Product[]
                : [];
              
              const dependenciesOut = product.metadata?.dependencies_out
                ? product.metadata.dependencies_out
                    .map(id => getProductById(id))
                    .filter(Boolean) as Product[]
                : [];
              
              return (
                <ProductDeploymentCard
                  key={product.id}
                  product={product}
                  isViewer={isViewer}
                  showDependencies={showDependencies}
                  dependenciesIn={dependenciesIn}
                  dependenciesOut={dependenciesOut}
                  onEditDeployment={setEditDeploymentProduct}
                  onEditDependencies={setEditDependenciesProduct}
                />
              );
            })}
          </div>
        ) : viewMode === 'table' ? (
          <DeploymentTable
            products={filteredProducts}
            isViewer={isViewer}
            showDependencies={showDependencies}
            onEditDeployment={setEditDeploymentProduct}
            onEditDependencies={setEditDependenciesProduct}
          />
        ) : (
          <SchematicView
            products={filteredProducts}
            showDependencies={showDependencies}
            isViewer={isViewer}
            onEditDeployment={setEditDeploymentProduct}
          />
        )}
      </div>
      
      {/* Modals */}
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