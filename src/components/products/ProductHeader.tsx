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
    <div className="bg-gradient-to-br from-eyone-blue via-eyone-blue/90 to-indigo-600 rounded-lg shadow-lg overflow-hidden">
      <div className="p-5 sm:p-7">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 sm:mb-8">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
              <Package className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Projets</h2>
              <p className="text-blue-100 text-sm sm:text-base">Gérez vos projets et leurs rôles</p>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex gap-3 sm:ml-auto">
            <button
              onClick={() => navigate('/project-mapping')}
              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white px-4 py-2 sm:px-5 sm:py-2.5 text-sm sm:text-base rounded-lg hover:bg-white/20 transition-all"
            >
              <Map className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Cartographie</span>
            </button>
            {!isViewer && (
              <button
                onClick={onAddProduct}
                className="flex items-center gap-2 bg-white text-eyone-blue px-4 py-2 sm:px-5 sm:py-2.5 text-sm sm:text-base rounded-lg hover:bg-blue-50 transition-all shadow-md"
              >
                <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Nouveau projet</span>
              </button>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Total Projects */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-5 transition-all hover:bg-white/20">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <Package className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-sm sm:text-base font-medium">Total</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'total' ? null : 'total')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{totalProducts}</div>
            {showInfoTooltip === 'total' && (
              <div className="mt-3 p-3 bg-black/20 backdrop-blur-sm rounded-lg text-sm text-blue-100 animate-fadeIn">
                Nombre total de projets dans le système
              </div>
            )}
          </div>

          {/* In Development */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-5 transition-all hover:bg-white/20">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <Package className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-sm sm:text-base font-medium">En cours</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'development' ? null : 'development')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{inDevelopment}</div>
            {showInfoTooltip === 'development' && (
              <div className="mt-3 p-3 bg-black/20 backdrop-blur-sm rounded-lg text-sm text-blue-100 animate-fadeIn">
                Projets actuellement en développement
              </div>
            )}
          </div>

          {/* Delayed */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-5 transition-all hover:bg-white/20">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <Package className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-sm sm:text-base font-medium">En retard</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'delayed' ? null : 'delayed')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{delayedProducts}</div>
            {showInfoTooltip === 'delayed' && (
              <div className="mt-3 p-3 bg-black/20 backdrop-blur-sm rounded-lg text-sm text-blue-100 animate-fadeIn">
                Projets ayant dépassé leur date d'échéance
              </div>
            )}
          </div>

          {/* Deployed */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-5 transition-all hover:bg-white/20">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <Package className="w-5 h-5 sm:w-6 sm:h-6" />
              <span className="text-sm sm:text-base font-medium">Déployés</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'deployed' ? null : 'deployed')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{deployedProducts}</div>
            {showInfoTooltip === 'deployed' && (
              <div className="mt-3 p-3 bg-black/20 backdrop-blur-sm rounded-lg text-sm text-blue-100 animate-fadeIn">
                Projets déployés en production
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductHeader;