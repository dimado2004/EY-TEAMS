import React from 'react';
import { Map, Share } from 'lucide-react';
import type { Product } from '../../types/product';
import ExportButtons from './ExportButtons';

interface ProjectMappingHeaderProps {
  totalProducts: number;
  deployedProducts: number;
  environmentsUsed: number;
  dependenciesCount: number;
  showDependencies: boolean;
  onToggleDependencies: () => void;
  products: Product[];
  filteredProducts: Product[];
}

const ProjectMappingHeader: React.FC<ProjectMappingHeaderProps> = ({
  totalProducts,
  deployedProducts,
  environmentsUsed,
  dependenciesCount,
  showDependencies,
  onToggleDependencies,
  products,
  filteredProducts,
}) => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Map className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Cartographie des Projets</h2>
            <p className="text-blue-100 dark:text-blue-200">Visualisation des déploiements et dépendances</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ExportButtons 
            products={products}
            filteredProducts={filteredProducts}
            title="Cartographie des Projets - Déploiement par Environnement"
            showDropdown={true}
          />
          
          <button
            className={`flex items-center gap-2 px-3 py-2 ${
              showDependencies 
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' 
                : 'bg-white/10 text-white hover:bg-white/20'
            } rounded-lg`}
            onClick={onToggleDependencies}
          >
            <Share className="w-4 h-4" />
            <span>Dépendances</span>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Total des projets</div>
          <div className="text-3xl font-bold">{totalProducts}</div>
        </div>
        
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Déployés</div>
          <div className="text-3xl font-bold">{deployedProducts}</div>
        </div>
        
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Environnements</div>
          <div className="text-3xl font-bold">{environmentsUsed}</div>
        </div>
        
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Dépendances</div>
          <div className="text-3xl font-bold">{dependenciesCount}</div>
        </div>
      </div>
    </div>
  );
};

export default ProjectMappingHeader;