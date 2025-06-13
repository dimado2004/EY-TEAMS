import React, { useState } from 'react';
import { Package, Plus, Map, Info } from 'lucide-react';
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
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);

  return (
    <div className="bg-gradient-to-br from-eyone-blue via-eyone-blue/90 to-indigo-600 rounded-xl shadow-xl overflow-hidden">
      <div className="p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-inner">
            <Package className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Projets</h2>
            <p className="text-blue-100 text-sm sm:text-base">Gérez vos projets et leurs rôles</p>
          </div>
          <div className="flex gap-2 ml-auto">
            <button
              onClick={() => navigate('/project-mapping')}
              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-all duration-300 hover:scale-105"
            >
              <Map className="w-4 h-4" />
              Cartographie
            </button>
            {!isViewer && (
              <button
                onClick={onAddProduct}
                className="flex items-center gap-2 bg-white text-eyone-blue px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300 hover:scale-105 shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Nouveau projet
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <Package className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-medium">Total</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'total' ? null : 'total')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold text-white tracking-tight">{totalProducts}</div>
            {showInfoTooltip === 'total' && (
              <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Nombre total de projets dans le système
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <Package className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-medium">En cours</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'development' ? null : 'development')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold text-white tracking-tight">{inDevelopment}</div>
            {showInfoTooltip === 'development' && (
              <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Projets actuellement en développement
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <Package className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-medium">En retard</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'delayed' ? null : 'delayed')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold text-white tracking-tight">{delayedProducts}</div>
            {showInfoTooltip === 'delayed' && (
              <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Projets ayant dépassé leur date d'échéance
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <Package className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-medium">Déployés</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'deployed' ? null : 'deployed')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold text-white tracking-tight">{deployedProducts}</div>
            {showInfoTooltip === 'deployed' && (
              <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Projets déployés et en production
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductHeader;