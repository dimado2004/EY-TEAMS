import React from 'react';
import { Map, Share } from 'lucide-react';
import ExportButtons from './ExportButtons';

interface SprintMappingHeaderProps {
  totalSprints: number;
  activeSprints: number;
  environmentsUsed: number;
  dependenciesCount: number;
  showDependencies: boolean;
  onToggleDependencies: () => void;
  sprints: any[];
  filteredSprints: any[];
}

const SprintMappingHeader: React.FC<SprintMappingHeaderProps> = ({
  totalSprints,
  activeSprints,
  environmentsUsed,
  dependenciesCount,
  showDependencies,
  onToggleDependencies,
  sprints,
  filteredSprints,
}) => {
  return (
    <div className="bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-900 dark:to-pink-900 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Map className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Cartographie des Sprints</h2>
            <p className="text-purple-100 dark:text-purple-200">
              Visualisation des cycles, dépendances et environnements
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ExportButtons
            products={sprints}
            filteredProducts={filteredSprints}
            title="Cartographie des Sprints - Planification et Environnements"
            showDropdown={true}
          />

          <button
            className={`flex items-center gap-2 px-3 py-2 ${
              showDependencies
                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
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
          <div className="text-lg mb-1">Total des Sprints</div>
          <div className="text-3xl font-bold">{totalSprints}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Actifs</div>
          <div className="text-3xl font-bold">{activeSprints}</div>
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

export default SprintMappingHeader;