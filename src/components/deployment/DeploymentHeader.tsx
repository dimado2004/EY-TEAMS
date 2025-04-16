import React from 'react';
import { Rocket, Plus, Book, CheckSquare } from 'lucide-react';

interface DeploymentHeaderProps {
  stats: {
    planned: number;
    inProgress: number;
    completed: number;
    readyTasks: number;
  };
  canCreate: boolean;
  onCreateDeployment: () => void;
}

const DeploymentHeader: React.FC<DeploymentHeaderProps> = ({ stats, canCreate, onCreateDeployment }) => {
  return (
    <div className="bg-gradient-to-r from-teal-600 to-cyan-600 dark:from-teal-800 dark:to-cyan-800 rounded-lg p-4 md:p-6 text-white">
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <div className="flex items-center gap-2 md:gap-3">
          <Rocket className="w-6 h-6 md:w-8 md:h-8" />
          <div>
            <h2 className="text-xl md:text-2xl font-bold">Mise En Production</h2>
            <p className="text-sm md:text-base text-teal-100 dark:text-teal-200">Gestion et suivi des déploiements</p>
          </div>
        </div>
        
        {canCreate && (
          <button
            onClick={onCreateDeployment}
            className="flex items-center gap-1 md:gap-2 bg-white text-teal-600 dark:bg-white/90 dark:text-teal-700 px-2 py-1 md:px-4 md:py-2 rounded-lg hover:bg-teal-50 dark:hover:bg-white/80 transition-colors text-sm md:text-base"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Nouveau déploiement</span>
            <span className="sm:hidden">Nouveau</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 md:p-4">
          <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2 text-xs md:text-sm">
            <Book className="w-4 h-4 md:w-5 md:h-5" />
            <span>Planifiés</span>
          </div>
          <div className="text-lg md:text-3xl font-bold">{stats.planned}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 md:p-4">
          <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2 text-xs md:text-sm">
            <Rocket className="w-4 h-4 md:w-5 md:h-5" />
            <span>En cours</span>
          </div>
          <div className="text-lg md:text-3xl font-bold">{stats.inProgress}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 md:p-4">
          <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2 text-xs md:text-sm">
            <CheckSquare className="w-4 h-4 md:w-5 md:h-5" />
            <span>Déployés</span>
          </div>
          <div className="text-lg md:text-3xl font-bold">{stats.completed}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 md:p-4">
          <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2 text-xs md:text-sm">
            <CheckSquare className="w-4 h-4 md:w-5 md:h-5" />
            <span>Tâches prêtes</span>
          </div>
          <div className="text-lg md:text-3xl font-bold">{stats.readyTasks}</div>
        </div>
      </div>
    </div>
  );
};

export default DeploymentHeader;