import React, { useState } from 'react';
import type { Deployment } from '../../types/deployment';
import type { Product } from '../../types/product';

// Import child components
import DeploymentHeader from './DeploymentHeader';
import DeploymentStatusChange from './DeploymentStatusChange';
import DeploymentKeyInfo from './DeploymentKeyInfo';
import DeploymentProgressBar from './DeploymentProgressBar';
import DeploymentTabNav from './DeploymentTabNav';
import DeploymentTaskList from './DeploymentTaskList';
import DeploymentChecklist from './DeploymentChecklist';
import DeploymentHistory from './DeploymentHistory';
import DeploymentRollbackPlan from './DeploymentRollbackPlan';
import { DEPLOYMENT_STATUS_LABELS } from '../../types/deployment';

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
      <DeploymentHeader
        deployment={deployment}
        isAdmin={isAdmin}
        onClose={onClose}
        onUpdateStatus={handleUpdateStatus}
        availableActions={availableActions}
      />
      
      {/* Status change input */}
      <DeploymentStatusChange
        showStatusInput={showStatusInput}
        statusMessage={statusMessage}
        onStatusMessageChange={setStatusMessage}
        onSubmitStatusChange={handleSubmitStatusChange}
        onCancelStatusChange={() => {
          setShowStatusInput(false);
          setStatusMessage('');
          setStatusToChange(null);
        }}
        statusToChange={statusToChange}
      />

      {/* Key Info Cards */}
      <DeploymentKeyInfo deployment={deployment} />

      {/* Progress Bar */}
      <DeploymentProgressBar 
        deployment={deployment}
        checklistItemsCompleted={checklistItemsCompleted}
      />

      {/* Tabs */}
      <div className="border-t border-gray-200 dark:border-gray-700">
        <DeploymentTabNav 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Tab Content */}
        <div className="p-4 md:p-6">
          {activeTab === 'overview' && (
            <DeploymentTaskList 
              tasks={deployment.tasks}
              product={product}
            />
          )}

          {activeTab === 'checklist' && (
            <DeploymentChecklist
              deployment={deployment}
              checklistItemsCompleted={checklistItemsCompleted}
              onChecklistItemUpdate={onChecklistItemUpdate}
              isAdmin={isAdmin}
            />
          )}
          
          {activeTab === 'history' && (
            <DeploymentHistory history={deployment.history} />
          )}
        </div>
      </div>
      
      {/* Rollback Plan */}
      <DeploymentRollbackPlan rollbackPlan={deployment.rollbackPlan} />
    </div>
  );
};

export default DeploymentDetails;