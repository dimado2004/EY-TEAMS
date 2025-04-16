import React, { useState } from 'react';
import { 
  Rocket, X, Calendar, Clock, Users, Tag, 
  Copy, CheckSquare, AlertCircle, List, FileClock, 
  ArrowRightCircle, Play, CheckCircle, XCircle,
  ChevronLeft
} from 'lucide-react';
import type { Deployment } from '../../types/deployment';
import type { Product } from '../../types/product';
import { DEPLOYMENT_STATUS_LABELS, DEPLOYMENT_STATUS_COLORS } from '../../types/deployment';

interface DeploymentDetailsProps {
  deployment: Deployment;
  product?: Product;
  isAdmin: boolean;
  onUpdate: (deploymentId: string, updates: Partial<Deployment>, statusMessage?: string) => Promise<void>;
  onChecklistItemUpdate: (
    deploymentId: string, 
    checklistType: 'preDeployment' | 'deployment' | 'postDeployment', 
    itemId: string, 
    completed: boolean
  ) => Promise<void>;
  onClose: () => void;
}

const DeploymentDetails: React.FC<DeploymentDetailsProps> = ({
  deployment,
  product,
  isAdmin,
  onUpdate,
  onChecklistItemUpdate,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'checklist' | 'history'>('overview');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [showStatusInput, setShowStatusInput] = useState<boolean>(false);
  const [statusToChange, setStatusToChange] = useState<Deployment['status'] | null>(null);

  const handleUpdateStatus = (status: Deployment['status']) => {
    if (!isAdmin) return;
    
    // Pour les changements de statut critiques, exiger un message
    if (['deployed', 'failed', 'cancelled'].includes(status)) {
      setStatusToChange(status);
      setShowStatusInput(true);
      return;
    }
    
    onUpdate(deployment.id, { status }, `Statut changé à ${DEPLOYMENT_STATUS_LABELS[status]}`);
  };

  const handleSubmitStatusChange = async () => {
    if (!statusToChange || !statusMessage.trim()) {
      alert('Veuillez fournir un commentaire pour ce changement de statut');
      return;
    }
    
    await onUpdate(deployment.id, { status: statusToChange }, statusMessage);
    setStatusMessage('');
    setShowStatusInput(false);
    setStatusToChange(null);
  };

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

  // Déterminer les actions disponibles selon le statut
  const getAvailableActions = () => {
    switch(deployment.status) {
      case 'planned':
        return ['in-progress', 'cancelled'];
      case 'in-progress':
        // Vérifier si la checklist de pré-déploiement est complète
        return checklistItemsCompleted('preDeployment').isComplete 
          ? ['validating', 'cancelled'] 
          : ['cancelled', 'failed'];
      case 'validating':
        // Vérifier si la checklist de déploiement est complète
        return checklistItemsCompleted('deployment').isComplete 
          ? ['deployed', 'failed'] 
          : ['failed'];
      case 'deployed':
        // Aucune action supplémentaire pour les déploiements réussis
        return [];
      case 'cancelled':
        // Possibilité de replanifier
        return ['planned'];
      case 'failed':
        // Possibilité de replanifier
        return ['planned'];
      default:
        return [];
    }
  };

  const availableActions = getAvailableActions();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      {/* Header */}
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
                    onClick={() => handleUpdateStatus(action as Deployment['status'])}
                    className={`px-2 py-1 text-xs rounded-lg ${
                      action === 'deployed' ? 'bg-green-600 text-white hover:bg-green-700' :
                      action === 'in-progress' ? 'bg-blue-600 text-white hover:bg-blue-700' :
                      action === 'cancelled' ? 'bg-gray-600 text-white hover:bg-gray-700' :
                      action === 'failed' ? 'bg-red-600 text-white hover:bg-red-700' :
                      'bg-teal-600 text-white hover:bg-teal-700'
                    }`}
                  >
                    {DEPLOYMENT_STATUS_LABELS[action as Deployment['status']]}
                  </button>
                ))}
              </div>
            )}
            
            <button
              onClick={onClose}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 rounded-full"
            >
              <X className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
        </div>
        
        {/* Status change input */}
        {showStatusInput && (
          <div className="mt-4 p-3 md:p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-lg">
            <h3 className="font-medium text-gray-900 dark:text-white text-sm mb-2">
              Veuillez fournir un commentaire pour ce changement de statut
            </h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={statusMessage}
                onChange={(e) => setStatusMessage(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
                placeholder="Commentaire obligatoire..."
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSubmitStatusChange}
                  disabled={!statusMessage.trim()}
                  className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex-1 sm:flex-none"
                >
                  Confirmer
                </button>
                <button
                  onClick={() => {
                    setShowStatusInput(false);
                    setStatusMessage('');
                    setStatusToChange(null);
                  }}
                  className="px-3 py-1 bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex-1 sm:flex-none"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Key Info Cards */}
      <div className="p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
              <Tag className="w-4 h-4" />
              <span className="text-sm">Version</span>
            </div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {deployment.version}
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Date planifiée</span>
            </div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {new Date(deployment.scheduledDate.seconds * 1000).toLocaleDateString()}
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
              <Users className="w-4 h-4" />
              <span className="text-sm">Créé par</span>
            </div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {deployment.createdBy}
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
              <CheckSquare className="w-4 h-4" />
              <span className="text-sm">Tâches</span>
            </div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">
              {deployment.tasks.length}
            </div>
          </div>
        </div>

        {/* Progression globale */}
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
      </div>

      {/* Tabs */}
      <div className="border-t border-gray-200 dark:border-gray-700">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            className={`px-4 py-3 font-medium text-sm border-b-2 ${
              activeTab === 'overview'
                ? 'text-teal-600 dark:text-teal-400 border-teal-600 dark:border-teal-400'
                : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('overview')}
          >
            Tâches à déployer
          </button>
          <button
            className={`px-4 py-3 font-medium text-sm border-b-2 ${
              activeTab === 'checklist'
                ? 'text-teal-600 dark:text-teal-400 border-teal-600 dark:border-teal-400'
                : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('checklist')}
          >
            Checklist
          </button>
          <button
            className={`px-4 py-3 font-medium text-sm border-b-2 ${
              activeTab === 'history'
                ? 'text-teal-600 dark:text-teal-400 border-teal-600 dark:border-teal-400'
                : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('history')}
          >
            Historique
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 md:p-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {deployment.tasks.map((task) => (
                <div
                  key={task.taskId}
                  className="p-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-medium text-gray-900 dark:text-white">{task.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      task.priority === 'high' ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300' :
                      task.priority === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300' :
                      'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                  {product && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-2">
                      <Package className="w-3 h-3" />
                      <span>{product.name}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'checklist' && (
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
                      <div key={item.id} className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                        <div className="pt-0.5">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => onChecklistItemUpdate(
                              deployment.id, 
                              'preDeployment', 
                              item.id, 
                              !item.completed
                            )}
                            className="h-5 w-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 disabled:opacity-50"
                            disabled={!isAdmin}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="text-sm text-gray-900 dark:text-white break-words">{item.description}</span>
                            {item.isRequired && (
                              <span className="ml-1 text-xs px-1.5 py-0.5 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded">
                                Requis
                              </span>
                            )}
                          </div>
                          {item.completed && item.completedBy && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Complété par {item.completedBy} le {item.completedAt && new Date(item.completedAt.seconds * 1000).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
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
                      <div key={item.id} className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                        <div className="pt-0.5">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => onChecklistItemUpdate(
                              deployment.id, 
                              'deployment', 
                              item.id, 
                              !item.completed
                            )}
                            className="h-5 w-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 disabled:opacity-50"
                            disabled={!isAdmin || !checklistItemsCompleted('preDeployment').isComplete}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="text-sm text-gray-900 dark:text-white break-words">{item.description}</span>
                            {item.isRequired && (
                              <span className="ml-1 text-xs px-1.5 py-0.5 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded">
                                Requis
                              </span>
                            )}
                          </div>
                          {item.completed && item.completedBy && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Complété par {item.completedBy} le {item.completedAt && new Date(item.completedAt.seconds * 1000).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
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
                      <div key={item.id} className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                        <div className="pt-0.5">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => onChecklistItemUpdate(
                              deployment.id, 
                              'postDeployment', 
                              item.id, 
                              !item.completed
                            )}
                            className="h-5 w-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 disabled:opacity-50"
                            disabled={!isAdmin || !checklistItemsCompleted('deployment').isComplete}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="text-sm text-gray-900 dark:text-white break-words">{item.description}</span>
                            {item.isRequired && (
                              <span className="ml-1 text-xs px-1.5 py-0.5 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded">
                                Requis
                              </span>
                            )}
                          </div>
                          {item.completed && item.completedBy && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Complété par {item.completedBy} le {item.completedAt && new Date(item.completedAt.seconds * 1000).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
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
          )}
          
          {activeTab === 'history' && (
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900 dark:text-white text-lg mb-4">
                Historique du déploiement
              </h3>
              
              <div className="relative pl-6 border-l-2 border-gray-200 dark:border-gray-700">
                {/* Événements */}
                <div className="space-y-6">
                  {deployment.history.map((event, index) => (
                    <div key={index} className="relative">
                      <div className={`absolute left-[-9px] top-0 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 ${
                        event.status === 'deployed' ? 'bg-green-500 dark:bg-green-600' :
                        event.status === 'in-progress' ? 'bg-blue-500 dark:bg-blue-600' :
                        event.status === 'failed' ? 'bg-red-500 dark:bg-red-600' :
                        event.status === 'cancelled' ? 'bg-gray-500 dark:bg-gray-600' :
                        'bg-teal-500 dark:bg-teal-600'
                      }`}></div>
                      
                      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg p-4 ml-4">
                        <div className="mb-2">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {event.status === 'planned' ? (
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-blue-500" />
                                <span>Déploiement planifié</span>
                              </div>
                            ) : event.status === 'in-progress' ? (
                              <div className="flex items-center gap-2">
                                <Play className="w-4 h-4 text-blue-500" />
                                <span>Déploiement démarré</span>
                              </div>
                            ) : event.status === 'validating' ? (
                              <div className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-purple-500" />
                                <span>Validation en cours</span>
                              </div>
                            ) : event.status === 'deployed' ? (
                              <div className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Déploiement réussi</span>
                              </div>
                            ) : event.status === 'cancelled' ? (
                              <div className="flex items-center gap-2">
                                <XCircle className="w-4 h-4 text-gray-500" />
                                <span>Déploiement annulé</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <XCircle className="w-4 h-4 text-red-500" />
                                <span>Déploiement échoué</span>
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{event.message}</p>
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(event.timestamp.seconds * 1000).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {deployment.rollbackPlan && (
        <div className="p-4 md:p-6 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Plan de rollback
          </h3>
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-lg">
            <p className="text-sm text-gray-800 dark:text-gray-300">{deployment.rollbackPlan}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeploymentDetails;