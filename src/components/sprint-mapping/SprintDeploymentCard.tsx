import React from 'react';
import { ExternalLink, Package, Workflow, Share, Plus } from 'lucide-react';
import type { Sprint } from '../../types/sprint';
import SprintDependencyBadges from './DependencyBadges';

interface SprintDeploymentCardProps {
  sprint: Sprint;
  isViewer: boolean;
  showDependencies: boolean;
  dependenciesIn: Sprint[];
  dependenciesOut: Sprint[];
  onEditDeployment: (sprint: Sprint) => void;
  onEditDependencies: (sprint: Sprint) => void;
}

const SprintDeploymentCard: React.FC<SprintDeploymentCardProps> = ({
  sprint,
  isViewer,
  showDependencies,
  dependenciesIn,
  dependenciesOut,
  onEditDeployment,
  onEditDependencies
}) => {
  return (
    <div 
      key={sprint.id}
      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <Package className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white">
              {sprint.name}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {sprint.goal || 'Pas d’objectif défini'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-xs ${
            sprint.status === 'active' 
              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
              : sprint.status === 'completed'
              ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300'
              : sprint.status === 'planning'
              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
              : 'bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300'
          }`}>
            {sprint.status}
          </span>
          
          {!isViewer && (
            <>
              <button 
                onClick={() => onEditDeployment(sprint)}
                className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded-full"
                title="Modifier les informations du sprint"
              >
                <Workflow className="w-5 h-5" />
              </button>
              <button 
                onClick={() => onEditDependencies(sprint)}
                className="p-1 text-gray-400 hover:text-purple-600 dark:text-gray-500 dark:hover:text-purple-400 rounded-full"
                title="Modifier les dépendances"
              >
                <Share className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Informations du sprint */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Informations du sprint
          </h5>
          {!isViewer && (
            <button
              onClick={() => onEditDeployment(sprint)}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-md transition-colors"
            >
              <Plus className="w-3 h-3" />
              Modifier
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-700">
            <div className="text-sm font-medium text-gray-900 dark:text-white">Début</div>
            <div className="text-sm text-gray-700 dark:text-gray-300">
              {sprint.startDate.toDate().toLocaleDateString()}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-700">
            <div className="text-sm font-medium text-gray-900 dark:text-white">Fin</div>
            <div className="text-sm text-gray-700 dark:text-gray-300">
              {sprint.endDate.toDate().toLocaleDateString()}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-700">
            <div className="text-sm font-medium text-gray-900 dark:text-white">Progression</div>
            <div className="text-sm text-gray-700 dark:text-gray-300">
              {sprint.progress}%
            </div>
          </div>
        </div>
      </div>

      {/* Dependencies Section */}
      {showDependencies && (
        <SprintDependencyBadges
          sprint={sprint}
          dependenciesIn={dependenciesIn}
          dependenciesOut={dependenciesOut}
        />
      )}
    </div>
  );
};

export default SprintDeploymentCard;
