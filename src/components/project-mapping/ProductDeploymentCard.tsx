import React from 'react';
import { ExternalLink, Package, Workflow, Share } from 'lucide-react';
import type { Product } from '../../types/product';
import { ENVIRONMENT_LABELS, ENVIRONMENT_COLORS } from '../../types/product';
import DependencyBadges from './DependencyBadges';

interface ProductDeploymentCardProps {
  product: Product;
  isViewer: boolean;
  showDependencies: boolean;
  dependenciesIn: Product[];
  dependenciesOut: Product[];
  onEditDeployment: (product: Product) => void;
  onEditDependencies: (product: Product) => void;
}

const ProductDeploymentCard: React.FC<ProductDeploymentCardProps> = ({
  product,
  isViewer,
  showDependencies,
  dependenciesIn,
  dependenciesOut,
  onEditDeployment,
  onEditDependencies
}) => {
  // Get the default product image
  const DEFAULT_PRODUCT_IMAGE = 'https://cdn3d.iconscout.com/3d/premium/thumb/product-3d-icon-download-in-png-blend-fbx-gltf-file-formats--tag-packages-box-marketing-advertisement-pack-branding-icons-4863042.png';

  return (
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
              {product.category || 'Aucune catégorie'} • {product.status}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-xs ${
            product.status === 'deployed' 
              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
              : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
          }`}>
            {product.status}
          </span>
          
          {!isViewer && (
            <>
              <button 
                onClick={() => onEditDeployment(product)}
                className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded-full"
                title="Modifier les déploiements"
              >
                <Workflow className="w-5 h-5" />
              </button>
              <button 
                onClick={() => onEditDependencies(product)}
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
        <DependencyBadges 
          product={product}
          dependenciesIn={dependenciesIn}
          dependenciesOut={dependenciesOut}
        />
      )}
    </div>
  );
};

export default ProductDeploymentCard;