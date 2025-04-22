import React from 'react';
import { Calendar, Tag, Clock, AlertCircle, CheckSquare } from 'lucide-react';
import type { Deployment } from '../../types/deployment';
import type { Product } from '../../types/product';
import { DEPLOYMENT_STATUS_COLORS, DEPLOYMENT_STATUS_LABELS } from '../../types/deployment';

interface DeploymentListProps {
  deployments: Deployment[];
  products: Product[];
  selectedDeploymentId: string | undefined;
  onSelectDeployment: (deployment: Deployment) => void;
  onOpenChecklist: (deployment: Deployment) => void;
}

const DeploymentList: React.FC<DeploymentListProps> = ({
  deployments,
  products,
  selectedDeploymentId,
  onSelectDeployment,
  onOpenChecklist
}) => {
  if (deployments.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 md:p-6">
        <div className="text-center py-6 md:py-8">
          <div className="mx-auto w-10 h-10 md:w-12 md:h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <Calendar className="w-5 h-5 md:w-6 md:h-6 text-gray-500 dark:text-gray-400" />
          </div>
          <h3 className="mt-3 md:mt-4 text-sm md:text-base font-medium text-gray-900 dark:text-white">Aucun déploiement</h3>
          <p className="mt-1 md:mt-2 text-xs md:text-sm text-gray-500 dark:text-gray-400">
            Aucun déploiement ne correspond à vos critères.
          </p>
        </div>
      </div>
    );
  }

  // Fonction pour déterminer si le déploiement est imminent (dans les 24h)
  const isImminent = (deploymentDate: Date) => {
    const now = new Date();
    const diffHours = (deploymentDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    return deploymentDate > now && diffHours <= 24;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 md:p-6">
        {deployments.map((deployment) => {
          const product = products.find(p => p.id === deployment.productId);
          const isSelected = selectedDeploymentId === deployment.id;
          const deploymentDate = new Date(deployment.scheduledDate.seconds * 1000);
          const imminent = isImminent(deploymentDate);
          
          // Calcul du nombre d'items complétés dans les checklists
          const getChecklistCompletionStats = (deployment: Deployment) => {
            const totalItems = 
              deployment.checklist.preDeployment.items.length + 
              deployment.checklist.deployment.items.length + 
              deployment.checklist.postDeployment.items.length;
            
            const completedItems = 
              deployment.checklist.preDeployment.items.filter(i => i.completed).length + 
              deployment.checklist.deployment.items.filter(i => i.completed).length + 
              deployment.checklist.postDeployment.items.filter(i => i.completed).length;
            
            return { total: totalItems, completed: completedItems };
          };
          
          const checklistStats = getChecklistCompletionStats(deployment);
          const checklistProgress = checklistStats.total > 0 
            ? Math.round((checklistStats.completed / checklistStats.total) * 100) 
            : 0;
          
          return (
            <div
              key={deployment.id}
              className={`p-4 cursor-pointer transition-all rounded-lg border ${
                isSelected 
                  ? 'border-teal-500 dark:border-teal-400 bg-teal-50 dark:bg-teal-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between">
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    {deployment.name}
                  </h3>
                  
                  <div className="flex flex-wrap gap-1">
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
                      {deployment.environment === 'production' ? 'Prod' : 'Staging'}
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                  {deployment.description}
                </p>
                
                <div className="flex flex-wrap items-center justify-between gap-y-2 mt-1">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <Calendar className="w-3 h-3" />
                      <span>{deploymentDate.toLocaleDateString()}</span>
                    </div>
                    
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <Clock className="w-3 h-3" />
                      <span>
                        {deploymentDate.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {product && (
                      <div className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs text-gray-700 dark:text-gray-300">
                        {product.name}
                      </div>
                    )}
                    
                    {imminent && deployment.status === 'planned' && (
                      <div className="flex items-center gap-1 text-xs px-2 py-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 rounded-full">
                        <AlertCircle className="w-3 h-3" />
                        <span>Imminent</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="mt-2 flex items-center gap-1">
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {deployment.tasks.length} tâche{deployment.tasks.length !== 1 ? 's' : ''}
                  </div>
                  
                  {deployment.tasks.some(task => task.priority === 'high') && (
                    <div className="px-2 py-0.5 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded-full text-xs">
                      Priorité haute
                    </div>
                  )}
                </div>
                
                {/* Ajout de la progression de la checklist */}
                <div className="mt-2">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-gray-500 dark:text-gray-400">Checklist</span>
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {checklistStats.completed}/{checklistStats.total}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        checklistProgress === 100 
                          ? 'bg-green-500 dark:bg-green-400' 
                          : 'bg-teal-500 dark:bg-teal-400'
                      }`}
                      style={{ width: `${checklistProgress}%` }}
                    ></div>
                  </div>
                </div>
                
                {/* Boutons d'action */}
                <div className="mt-3 flex justify-end gap-2">
                  <button 
                    className="px-3 py-1.5 text-sm bg-teal-100 hover:bg-teal-200 dark:bg-teal-900/30 dark:hover:bg-teal-900/50 text-teal-800 dark:text-teal-300 rounded-lg flex items-center gap-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenChecklist(deployment);
                    }}
                  >
                    <CheckSquare className="w-4 h-4" />
                    <span>Checklist</span>
                  </button>
                  
                  <button 
                    className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg"
                    onClick={() => onSelectDeployment(deployment)}
                  >
                    Détails
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DeploymentList;