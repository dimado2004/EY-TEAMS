import React, { useState } from 'react';
import { Rocket, Plus, Book, CheckSquare } from 'lucide-react';
import type { Deployment } from '../../types/deployment';
import { DEPLOYMENT_STATUS_COLORS, DEPLOYMENT_STATUS_LABELS } from '../../types/deployment';

interface DeploymentHeaderProps {
  deployment?: Deployment;
  isAdmin?: boolean;
  onClose?: () => void;
  onUpdateStatus?: (status: Deployment['status']) => void;
  availableActions?: Deployment['status'][];
  stats?: {
    planned: number;
    inProgress: number;
    completed: number;
    readyTasks: number;
  };
  canCreate?: boolean;
  onCreateDeployment?: () => void;
}

const DeploymentHeader: React.FC<DeploymentHeaderProps> = ({
  deployment,
  isAdmin = false,
  onClose,
  onUpdateStatus,
  availableActions = [],
  stats,
  canCreate,
  onCreateDeployment
}) => {
  // If we have deployment details, render the deployment header
  if (deployment) {
    return (
      <div className="p-4 md:p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="flex items-start gap-3">
            <Rocket className="w-5 h-5 md:w-6 md:h-6 text-teal-600 dark:text-teal-400 mt-1" />
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {deployment.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={`text-xs px-2 py-1 rounded-full ${
                  DEPLOYMENT_STATUS_COLORS[deployment.status].bg
                } ${DEPLOYMENT_STATUS_COLORS[deployment.status].text}`}>
                  {DEPLOYMENT_STATUS_LABELS[deployment.status]}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  deployment.environment === 'production'
                    ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300'
                    : 'bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300'
                }`}>
                  {deployment.environment === 'production' ? 'Production' : 'Pré-production'}
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                {deployment.description}
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && availableActions.length > 0 && (
              <div className="flex items-center gap-2">
                {availableActions.map(action => (
                  <button
                    key={action}
                    onClick={() => onUpdateStatus && onUpdateStatus(action)}
                    className={`px-2 py-1 text-xs rounded-lg ${
                      action === 'deployed' ? 'bg-green-600 text-white hover:bg-green-700' :
                      action === 'in-progress' ? 'bg-blue-600 text-white hover:bg-blue-700' :
                      action === 'cancelled' ? 'bg-gray-600 text-white hover:bg-gray-700' :
                      action === 'failed' ? 'bg-red-600 text-white hover:bg-red-700' :
                      'bg-teal-600 text-white hover:bg-teal-700'
                    }`}
                  >
                    {DEPLOYMENT_STATUS_LABELS[action]}
                  </button>
                ))}
              </div>
            )}
            
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 rounded-full"
              >
                <span className="sr-only">Fermer</span>
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
  
  // If we don't have deployment details, render the deployments overview header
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
          <div className="text-lg md:text-3xl font-bold">{stats?.planned || 0}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 md:p-4">
          <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2 text-xs md:text-sm">
            <Rocket className="w-4 h-4 md:w-5 md:h-5" />
            <span>En cours</span>
          </div>
          <div className="text-lg md:text-3xl font-bold">{stats?.inProgress || 0}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 md:p-4">
          <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2 text-xs md:text-sm">
            <CheckSquare className="w-4 h-4 md:w-5 md:h-5" />
            <span>Déployés</span>
          </div>
          <div className="text-lg md:text-3xl font-bold">{stats?.completed || 0}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 md:p-4">
          <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2 text-xs md:text-sm">
            <CheckSquare className="w-4 h-4 md:w-5 md:h-5" />
            <span>Tâches prêtes</span>
          </div>
          <div className="text-lg md:text-3xl font-bold">{stats?.readyTasks || 0}</div>
        </div>
      </div>
    </div>
  );
};

export default DeploymentHeader;