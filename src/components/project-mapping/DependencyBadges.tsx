import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Product } from '../../types/product';

interface DependencyBadgesProps {
  product: Product;
  dependenciesIn: Product[];
  dependenciesOut: Product[];
}

const DependencyBadges: React.FC<DependencyBadgesProps> = ({
  product,
  dependenciesIn,
  dependenciesOut
}) => {
  if (!product.metadata?.dependencies_in?.length && !product.metadata?.dependencies_out?.length) {
    return null;
  }

  return (
    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dépendances entrantes */}
        <div>
          <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Dépend de:
          </h5>
          {product.metadata?.dependencies_in && product.metadata.dependencies_in.length > 0 ? (
            <div className="space-y-2">
              {dependenciesIn.map(depProduct => (
                <div key={depProduct.id} className="flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <span className="text-sm text-blue-800 dark:text-blue-300">
                    {depProduct.name}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-2 text-gray-500 dark:text-gray-400 text-sm">
              Aucune dépendance entrante
            </div>
          )}
        </div>
        
        {/* Dépendances sortantes */}
        <div>
          <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Utilisé par:
          </h5>
          {product.metadata?.dependencies_out && product.metadata.dependencies_out.length > 0 ? (
            <div className="space-y-2">
              {dependenciesOut.map(depProduct => (
                <div key={depProduct.id} className="flex items-center gap-2 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <ArrowRight className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-sm text-purple-800 dark:text-purple-300">
                    {depProduct.name}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-2 text-gray-500 dark:text-gray-400 text-sm">
              Aucune dépendance sortante
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DependencyBadges;