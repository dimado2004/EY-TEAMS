import React from 'react';
import { X, FileClock, Rocket, CheckSquare, AlertCircle } from 'lucide-react';
import type { Deployment } from '../../../types/deployment';
import ChecklistItem from '../ChecklistItem';

interface ChecklistModalProps {
  deployment: Deployment;
  onClose: () => void;
  onChecklistItemUpdate: (
    deploymentId: string,
    checklistType: 'preDeployment' | 'deployment' | 'postDeployment',
    itemId: string,
    completed: boolean
  ) => Promise<void>;
  isAdmin: boolean;
}

const ChecklistModal: React.FC<ChecklistModalProps> = ({
  deployment,
  onClose,
  onChecklistItemUpdate,
  isAdmin
}) => {
  // Vérifier si tous les éléments requis sont complétés
  const checklistItemsCompleted = (checklistType: 'preDeployment' | 'deployment' | 'postDeployment') => {
    const checklist = deployment.checklist[checklistType];
    const requiredItems = checklist.items.filter(item => item.isRequired);
    const completedRequiredItems = requiredItems.filter(item => item.completed);
    
    return {
      total: requiredItems.length,
      completed: completedRequiredItems.length,
      isComplete: requiredItems.length === completedRequiredItems.length && requiredItems.length > 0
    };
  };

  // Calcul de la progression globale
  const getTotalProgress = () => {
    const preDeploymentStats = checklistItemsCompleted('preDeployment');
    const deploymentStats = checklistItemsCompleted('deployment');
    const postDeploymentStats = checklistItemsCompleted('postDeployment');
    
    const totalRequired = preDeploymentStats.total + deploymentStats.total + postDeploymentStats.total;
    const totalCompleted = preDeploymentStats.completed + deploymentStats.completed + postDeploymentStats.completed;
    
    return {
      total: totalRequired,
      completed: totalCompleted,
      percentage: totalRequired > 0 ? Math.round((totalCompleted / totalRequired) * 100) : 0
    };
  };
  
  const totalProgress = getTotalProgress();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 dark:bg-black/70 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-teal-600 to-cyan-600 dark:from-teal-800 dark:to-cyan-800 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckSquare className="w-6 h-6" />
              <div>
                <h2 className="text-xl font-bold">{deployment.name}</h2>
                <p className="text-teal-100 dark:text-teal-200 flex items-center gap-2">
                  <span>Checklist de déploiement</span>
                  <span className="bg-white/20 px-2 py-0.5 rounded text-xs">
                    {totalProgress.completed}/{totalProgress.total} items complétés
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Barre de progression globale */}
          <div className="mt-4 relative">
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all"
                style={{ width: `${totalProgress.percentage}%` }}
              ></div>
            </div>
            <div className="mt-1 text-sm text-right text-white/80">{totalProgress.percentage}% complété</div>
          </div>
        </div>
        
        {/* Contenu avec défilement */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="space-y-8">
            {/* Pré-déploiement */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900 dark:text-white text-lg flex items-center gap-2">
                  <FileClock className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  Pré-déploiement
                </h3>
                <div className={`text-sm px-2 py-1 rounded-full ${
                  checklistItemsCompleted('preDeployment').isComplete
                    ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                    : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300'
                }`}>
                  {checklistItemsCompleted('preDeployment').completed}/{checklistItemsCompleted('preDeployment').total}
                </div>
              </div>
              
              <div className="space-y-2">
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
            
            {/* Déploiement */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900 dark:text-white text-lg flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  Déploiement
                </h3>
                <div className={`text-sm px-2 py-1 rounded-full ${
                  checklistItemsCompleted('deployment').isComplete
                    ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                    : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300'
                }`}>
                  {checklistItemsCompleted('deployment').completed}/{checklistItemsCompleted('deployment').total}
                </div>
              </div>
              
              <div className="space-y-2">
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
                <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>
                      Complétez la checklist de pré-déploiement avant de continuer
                    </span>
                  </div>
                </div>
              )}
            </div>
            
            {/* Post-déploiement */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900 dark:text-white text-lg flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  Post-déploiement
                </h3>
                <div className={`text-sm px-2 py-1 rounded-full ${
                  checklistItemsCompleted('postDeployment').isComplete
                    ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                    : 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300'
                }`}>
                  {checklistItemsCompleted('postDeployment').completed}/{checklistItemsCompleted('postDeployment').total}
                </div>
              </div>
              
              <div className="space-y-2">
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
                <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-lg">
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
        
        {/* Footer */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 sticky bottom-0 bg-white dark:bg-gray-800 shadow-md">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {totalProgress.completed} sur {totalProgress.total} items complétés
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChecklistModal;