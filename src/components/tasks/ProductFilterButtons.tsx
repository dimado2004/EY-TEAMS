import React, { useState, useMemo } from 'react';
import { Package, X, ChevronDown, ChevronUp } from 'lucide-react';
import type { Product } from '../../types/product';
import type { Task } from '../../types/task';

interface ProductFilterButtonsProps {
  products: Product[];
  tasks?: Task[]; // Liste des tâches pour calculer le nombre par produit
  selectedProductId: string;
  onProductChange: (productId: string) => void;
  className?: string;
}

const ProductFilterButtons: React.FC<ProductFilterButtonsProps> = ({
  products,
  tasks = [],
  selectedProductId,
  onProductChange,
  className = ''
}) => {
  const [showAllProducts, setShowAllProducts] = useState(false);
  const maxVisibleProducts = 5;

  // Calculer le nombre de tâches par produit et ordonner les produits
  const sortedProducts = useMemo(() => {
    if (!tasks.length) {
      return products; // Si pas de tâches, retourner l'ordre original
    }

    const productTaskCounts = products.map(product => {
      const taskCount = tasks.filter(task => task.productId === product.id).length;
      return {
        ...product,
        taskCount
      };
    });

    // Ordonner par nombre de tâches décroissant, puis par nom alphabétique
    return productTaskCounts.sort((a, b) => {
      if (b.taskCount !== a.taskCount) {
        return b.taskCount - a.taskCount;
      }
      return a.name.localeCompare(b.name);
    });
  }, [products, tasks]);

  const selectedProduct = sortedProducts.find(p => p.id === selectedProductId);
  const visibleProducts = showAllProducts ? sortedProducts : sortedProducts.slice(0, maxVisibleProducts);
  const hasMoreProducts = sortedProducts.length > maxVisibleProducts;

  const getProductColor = (productId: string) => {
    // Générer une couleur basée sur l'ID du produit pour la cohérence
    const colors = [
      'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-700',
      'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-700',
      'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-700',
      'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-700',
      'bg-pink-100 text-pink-700 border-pink-200 dark:bg-pink-900/20 dark:text-pink-300 dark:border-pink-700',
      'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300 dark:border-indigo-700',
      'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-700',
      'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-700',
      'bg-teal-100 text-teal-700 border-teal-200 dark:bg-teal-900/20 dark:text-teal-300 dark:border-teal-700',
      'bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-900/20 dark:text-cyan-300 dark:border-cyan-700'
    ];
    
    // Utiliser l'index du produit dans la liste pour la cohérence
    const index = sortedProducts.findIndex(p => p.id === productId);
    return colors[index % colors.length];
  };

  const getSelectedProductColor = () => {
    if (selectedProductId === 'all') {
      return 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600';
    }
    return getProductColor(selectedProductId);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Titre et bouton "Tous les produits" */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <Package className="w-4 h-4" />
          Filtrer par produit
        </h3>
        <button
          onClick={() => onProductChange('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all duration-200 hover:scale-105 ${
            selectedProductId === 'all'
              ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-700 shadow-md'
              : 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Tous
        </button>
      </div>

      {/* Produit sélectionné actuellement */}
      {selectedProductId !== 'all' && selectedProduct && (
        <div className="p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-700 rounded-lg mb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${getProductColor(selectedProductId).split(' ')[0]}`}></div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {selectedProduct.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Produit sélectionné
                </p>
              </div>
            </div>
            <button
              onClick={() => onProductChange('all')}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Boutons des produits en ligne */}
      <div className="flex flex-wrap gap-2">
        {visibleProducts.map((product) => (
          <button
            key={product.id}
            onClick={() => onProductChange(product.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-200 hover:scale-105 ${
              selectedProductId === product.id
                ? `${getProductColor(product.id)} shadow-md ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-800`
                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${getProductColor(product.id).split(' ')[0]}`}></div>
            <span className={`text-sm font-medium ${
              selectedProductId === product.id
                ? 'text-current'
                : 'text-gray-900 dark:text-white'
            }`}>
              {product.name}
            </span>
            {tasks.length > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                selectedProductId === product.id
                  ? 'bg-current text-white'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
              }`}>
                {(product as any).taskCount || 0}
              </span>
            )}
            {selectedProductId === product.id && (
              <div className="w-2 h-2 rounded-full bg-current"></div>
            )}
          </button>
        ))}

        {/* Bouton pour afficher/masquer plus de produits */}
        {hasMoreProducts && (
          <button
            onClick={() => setShowAllProducts(!showAllProducts)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            {showAllProducts ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Voir moins
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                +{products.length - maxVisibleProducts}
              </>
            )}
          </button>
        )}
      </div>

      {/* Statistiques compactes */}
      {selectedProductId !== 'all' && (
        <div className="mt-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="flex items-center justify-center gap-4 text-center">
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {selectedProduct?.metadata?.teamSize || 0}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Membres</p>
            </div>
            <div className="w-px h-6 bg-gray-300 dark:bg-gray-600"></div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {selectedProduct?.metadata?.complexity || 'medium'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Complexité</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductFilterButtons;
