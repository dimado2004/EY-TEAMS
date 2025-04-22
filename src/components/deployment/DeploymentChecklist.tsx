import React from 'react';
import { FileClock, Rocket, CheckSquare, AlertCircle } from 'lucide-react';
import ChecklistItem from './ChecklistItem';
import type { Deployment } from '../../types/deployment';

interface DeploymentChecklistProps {
  deployment: Deployment;
  checklistItemsCompleted: (checklistType: 'preDeployment' | 'deployment' | 'postDeployment') => {
    total: number;
    completed: number;
    isComplete: boolean;
  };
  onChecklistItemUpdate: (
    deploymentId: string,
    checklistType: 'preDeployment' | 'deployment' | 'postDeployment',
    itemId: string,
    completed: boolean
  ) => Promise<void>;
  isAdmin: boolean;
}

const DeploymentChecklist: React.FC<DeploymentChecklistProps> = ({
  deployment,
  checklistItemsCompleted,
  onChecklistItemUpdate,
  isAdmin
}) => {
  return (
    <div className="space-y-6">
      {/* Pré-déploiement */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
        <div className="bg-gray-50 dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
              <FileClock className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              Pré-déploiement
            </h3>
            <div className={`text-xs px-2 py-1 rounded-full ${
              checklistItemsCompleted('preDeployment').isComplete
                ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300'
            }`}>
              {checklistItemsCompleted('preDeployment').isComplete 
                ? 'Complété' 
                : `${checklistItemsCompleted('preDeployment').completed}/${checklistItemsCompleted('preDeployment').total}`}
            </div>
          </div>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {deployment.checklist.preDeployment.items.map((item) => (
              <ChecklistItem
                key={item.id}
                id={item.id}
                description={item.description}
                isRequired={item.isRequired}
                completed={item.completed}
                completedBy={item.completedBy}
                completedAt={item.completedAt}
                onToggle={() => onChecklistItemUpdate(
                  deployment.id, 
                  'preDeployment', 
                  item.id, 
                  !item.completed
                )}
                disabled={!isAdmin}
              />
            ))}
          </div>
        </div>
      </div>
      
      {/* Déploiement */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
        <div className="bg-gray-50 dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
              <Rocket className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              Déploiement
            </h3>
            <div className={`text-xs px-2 py-1 rounded-full ${
              checklistItemsCompleted('deployment').isComplete
                ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300'
            }`}>
              {checklistItemsCompleted('deployment').isComplete 
                ? 'Complété' 
                : `${checklistItemsCompleted('deployment').completed}/${checklistItemsCompleted('deployment').total}`}
            </div>
          </div>
        </div>
        
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {deployment.checklist.deployment.items.map((item) => (
              <ChecklistItem
                key={item.id}
                id={item.id}
                description={item.description}
                isRequired={item.isRequired}
                completed={item.completed}
                completedBy={item.completedBy}
                completedAt={item.completedAt}
                onToggle={() => onChecklistItemUpdate(
                  deployment.id, 
                  'deployment', 
                  item.id, 
                  !item.completed
                )}
                disabled={!isAdmin || !checklistItemsCompleted('preDeployment').isComplete}
              />
            ))}
          </div>
          
          {!checklistItemsCompleted('preDeployment').isComplete && (
            <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-lg">
              <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>
                  Complétez la checklist de pré-déploiement avant de continuer
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Post-déploiement */}
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
        <div className="bg-gray-50 dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              Post-déploiement
            </h3>
            <div className={`text-xs px-2 py-1 rounded-full ${
              checklistItemsCompleted('postDeployment').isComplete
                ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300'
            }`}>
              {checklistItemsCompleted('postDeployment').isComplete 
                ? 'Complété' 
                : `${checklistItemsCompleted('postDeployment').completed}/${checklistItemsCompleted('postDeployment').total}`}
            </div>
          </div>
        </div>
        
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {deployment.checklist.postDeployment.items.map((item) => (
              <ChecklistItem
                key={item.id}
                id={item.id}
                description={item.description}
                isRequired={item.isRequired}
                completed={item.completed}
                completedBy={item.completedBy}
                completedAt={item.completedAt}
                onToggle={() => onChecklistItemUpdate(
                  deployment.id, 
                  'postDeployment', 
                  item.id, 
                  !item.completed
                )}
                disabled={!isAdmin || !checklistItemsCompleted('deployment').isComplete}
              />
            ))}
          </div>
          
          {!checklistItemsCompleted('deployment').isComplete && (
            <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-lg">
              <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>
                  Complétez la checklist de déploiement avant de continuer
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeploymentChecklist;