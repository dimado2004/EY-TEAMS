import React from 'react';
import { Package, Plus, Map } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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
  const navigate = useNavigate();

  return (
    <div className="bg-gradient-to-r from-eyone-blue to-eyone-blue/80 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Package className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Projets</h2>
            <p className="text-blue-100">Gérez vos projets et leurs rôles</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/project-mapping')}
            className="flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-colors"
          >
            <Map className="w-4 h-4" />
            Cartographie
          </button>
          {!isViewer && (
            <button
              onClick={onAddProduct}
              className="flex items-center gap-2 bg-white text-eyone-blue px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Nouveau projet
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-lg mb-1">Total</div>
          <div className="text-3xl font-bold">{totalProducts}</div>
        </div>

        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-lg mb-1">En cours</div>
          <div className="text-3xl font-bold">{inDevelopment}</div>
        </div>

        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-lg mb-1">En retard</div>
          <div className="text-3xl font-bold">{delayedProducts}</div>
        </div>

        <div className="bg-white/10 rounded-lg p-4">
          <div className="text-lg mb-1">Déployés</div>
          <div className="text-3xl font-bold">{deployedProducts}</div>
        </div>
      </div>
    </div>
  );
};

export default ProductHeader;