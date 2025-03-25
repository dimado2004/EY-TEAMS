import React from 'react';
import { Package, Plus } from 'lucide-react';

interface ProductHeaderProps {
  totalProducts: number;
  inDevelopment: number;
  delayedProducts: number;
  deployedProducts: number;
  isViewer: boolean;
  onAddProduct: () => void;
}

const ProductHeader: React.FC<ProductHeaderProps> = ({
  totalProducts,
  inDevelopment,
  delayedProducts,
  deployedProducts,
  isViewer,
  onAddProduct
}) => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Package className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Projets</h2>
            <p className="text-blue-100 dark:text-blue-200">Gérez et suivez vos projets</p>
          </div>
        </div>
        {!isViewer && (
          <button
            onClick={onAddProduct}
            className="flex items-center gap-2 bg-white text-blue-600 dark:bg-white/90 dark:text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-white/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nouveau projet
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Total</div>
          <div className="text-3xl font-bold">{totalProducts}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">En cours</div>
          <div className="text-3xl font-bold">{inDevelopment}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">En retard</div>
          <div className="text-3xl font-bold">{delayedProducts}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Déployés</div>
          <div className="text-3xl font-bold">{deployedProducts}</div>
        </div>
      </div>
    </div>
  );
};

export default ProductHeader;