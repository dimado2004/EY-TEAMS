import React from 'react';
import type { Deployment } from '../../types/deployment';

interface DeploymentProgressBarProps {
  deployment: Deployment;
  checklistItemsCompleted: (checklistType: 'preDeployment' | 'deployment' | 'postDeployment') => {
    total: number;
    completed: number;
    isComplete: boolean;
  };
}

const DeploymentProgressBar: React.FC<DeploymentProgressBarProps> = ({
  deployment,
  checklistItemsCompleted
}) => {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/30 p-4 md:p-6 rounded-lg mb-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Progression du déploiement
      </h3>
      <div className="space-y-5">
        <div>
          <div className="flex justify-between items-center text-sm mb-2">
            <span className="font-medium text-gray-900 dark:text-white">
              Pré-déploiement
            </span>
            <span className="text-gray-600 dark:text-gray-400">
              {checklistItemsCompleted('preDeployment').completed}/{checklistItemsCompleted('preDeployment').total}
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2.5">
            <div
              className={`h-full rounded-full bg-teal-500`}
              style={{ 
                width: `${checklistItemsCompleted('preDeployment').total > 0 
                  ? (checklistItemsCompleted('preDeployment').completed / checklistItemsCompleted('preDeployment').total) * 100 
                  : 0}%` 
              }}
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center text-sm mb-2">
            <span className="font-medium text-gray-900 dark:text-white">
              Déploiement
            </span>
            <span className="text-gray-600 dark:text-gray-400">
              {checklistItemsCompleted('deployment').completed}/{checklistItemsCompleted('deployment').total}
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2.5">
            <div
              className={`h-full rounded-full bg-teal-500`}
              style={{ 
                width: `${checklistItemsCompleted('deployment').total > 0 
                  ? (checklistItemsCompleted('deployment').completed / checklistItemsCompleted('deployment').total) * 100 
                  : 0}%` 
              }}
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center text-sm mb-2">
            <span className="font-medium text-gray-900 dark:text-white">
              Post-déploiement
            </span>
            <span className="text-gray-600 dark:text-gray-400">
              {checklistItemsCompleted('postDeployment').completed}/{checklistItemsCompleted('postDeployment').total}
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2.5">
            <div
              className={`h-full rounded-full bg-teal-500`}
              style={{ 
                width: `${checklistItemsCompleted('postDeployment').total > 0 
                  ? (checklistItemsCompleted('postDeployment').completed / checklistItemsCompleted('postDeployment').total) * 100 
                  : 0}%` 
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeploymentProgressBar;