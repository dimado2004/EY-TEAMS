import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { deploymentService } from '../services/deploymentService';
import { productService } from '../services/productService';
import type { Deployment } from '../types/deployment';
import type { Product } from '../types/product';
import type { Task } from '../types/task';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

// Import components
import DeploymentHeader from './deployment/DeploymentHeader';
import DeploymentList from './deployment/DeploymentList';
import DeploymentFilters from './deployment/DeploymentFilters';
import CreateDeploymentModal from './deployment/modals/CreateDeploymentModal';
import DeploymentDetails from './deployment/DeploymentDetails';
import ReadyTasksList from './deployment/ReadyTasksList';
import ChecklistModal from './deployment/modals/ChecklistModal';

const ProductionDeployment: React.FC = () => {
  const { userProfile } = useAuth();
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tasksReadyForDeploy, setTasksReadyForDeploy] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDeployment, setSelectedDeployment] = useState<Deployment | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'checklist' | 'history'>('overview');
  const [checklistModalDeployment, setChecklistModalDeployment] = useState<Deployment | null>(null);
  
  // Filter states
  const [filters, setFilters] = useState({
    status: 'all' as 'all' | Deployment['status'],
    environment: 'all' as 'all' | 'staging' | 'production',
    product: 'all',
    search: '',
    dateRange: {
      start: '',
      end: ''
    }
  });

  const isAdmin = userProfile?.role === 'admin' || userProfile?.role === 'superadmin';
  const canCreateDeployments = isAdmin || userProfile?.role === 'manager';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [deploymentsData, productsData, readyTasks] = await Promise.all([
        deploymentService.getAllDeployments(),
        productService.getAllProducts(),
        deploymentService.getTasksReadyForDeployment()
      ]);
      
      setDeployments(deploymentsData);
      setProducts(productsData);
      setTasksReadyForDeploy(readyTasks);
      setError(null);
    } catch (err) {
      console.error("Error loading deployment data:", err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDeployment = async (data: Omit<Deployment, 'id' | 'history' | 'createdAt' | 'updatedAt'>) => {
    try {
      setLoading(true);
      await deploymentService.createDeployment({
        ...data,
        createdBy: userProfile?.uid || ''
      });
      
      await loadData();
      setShowCreateModal(false);
    } catch (err) {
      console.error("Error creating deployment:", err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDeployment = async (deploymentId: string, updates: Partial<Deployment>, statusMessage?: string) => {
    if (!userProfile) return;
    
    try {
      setLoading(true);
      await deploymentService.updateDeployment(deploymentId, updates, userProfile.uid, statusMessage);
      
      await loadData();
      
      // Refresh selected deployment if it's the current one
      if (selectedDeployment?.id === deploymentId) {
        const updated = await deploymentService.getDeployment(deploymentId);
        setSelectedDeployment(updated);
      }
      
      // Also refresh the checklist modal deployment if it's open
      if (checklistModalDeployment?.id === deploymentId) {
        const updated = await deploymentService.getDeployment(deploymentId);
        setChecklistModalDeployment(updated);
      }
    } catch (err) {
      console.error("Error updating deployment:", err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleChecklistItemUpdate = async (
    deploymentId: string, 
    checklistType: 'preDeployment' | 'deployment' | 'postDeployment', 
    itemId: string, 
    completed: boolean
  ) => {
    if (!userProfile) return;
    
    try {
      setLoading(true);
      
      // First update the remote data
      await deploymentService.updateChecklistItem(
        deploymentId,
        checklistType,
        itemId,
        completed,
        userProfile.uid
      );
      
      // Then update the local state for immediate UI response
      if (selectedDeployment && selectedDeployment.id === deploymentId) {
        const updatedItems = [...selectedDeployment.checklist[checklistType].items];
        const itemIndex = updatedItems.findIndex(item => item.id === itemId);
        
        if (itemIndex !== -1) {
          updatedItems[itemIndex] = {
            ...updatedItems[itemIndex],
            completed,
            completedBy: completed ? userProfile.displayName || userProfile.email : undefined,
            completedAt: completed ? { seconds: Date.now() / 1000, nanoseconds: 0 } : undefined
          };
          
          setSelectedDeployment({
            ...selectedDeployment,
            checklist: {
              ...selectedDeployment.checklist,
              [checklistType]: {
                ...selectedDeployment.checklist[checklistType],
                items: updatedItems
              }
            }
          });
        }
      }
      
      // Update the checklist modal deployment if it's open
      if (checklistModalDeployment && checklistModalDeployment.id === deploymentId) {
        const updatedItems = [...checklistModalDeployment.checklist[checklistType].items];
        const itemIndex = updatedItems.findIndex(item => item.id === itemId);
        
        if (itemIndex !== -1) {
          updatedItems[itemIndex] = {
            ...updatedItems[itemIndex],
            completed,
            completedBy: completed ? userProfile.displayName || userProfile.email : undefined,
            completedAt: completed ? { seconds: Date.now() / 1000, nanoseconds: 0 } : undefined
          };
          
          setChecklistModalDeployment({
            ...checklistModalDeployment,
            checklist: {
              ...checklistModalDeployment.checklist,
              [checklistType]: {
                ...checklistModalDeployment.checklist[checklistType],
                items: updatedItems
              }
            }
          });
        }
      }
      
      // Refresh the deployment to ensure we have the latest data
      if (selectedDeployment?.id === deploymentId || checklistModalDeployment?.id === deploymentId) {
        const refreshedDeployment = await deploymentService.getDeployment(deploymentId);
        
        if (selectedDeployment?.id === deploymentId) {
          setSelectedDeployment(refreshedDeployment);
        }
        
        if (checklistModalDeployment?.id === deploymentId) {
          setChecklistModalDeployment(refreshedDeployment);
        }
      }
      
    } catch (err) {
      console.error("Error updating checklist item:", err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Handle opening the deployment with checklist tab active
  const handleOpenChecklist = (deployment: Deployment) => {
    setSelectedDeployment(deployment);
    setActiveTab('checklist');
  };
  
  // Handle opening the checklist modal
  const handleOpenChecklistModal = (deployment: Deployment) => {
    setChecklistModalDeployment(deployment);
  };

  // Filter deployments
  const filteredDeployments = deployments.filter(deployment => {
    if (filters.status !== 'all' && deployment.status !== filters.status) return false;
    if (filters.environment !== 'all' && deployment.environment !== filters.environment) return false;
    if (filters.product !== 'all' && deployment.productId !== filters.product) return false;
    
    if (filters.dateRange.start) {
      const startDate = new Date(filters.dateRange.start);
      const deploymentDate = new Date(deployment.scheduledDate.seconds * 1000);
      if (deploymentDate < startDate) return false;
    }
    
    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end);
      const deploymentDate = new Date(deployment.scheduledDate.seconds * 1000);
      if (deploymentDate > endDate) return false;
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        deployment.name.toLowerCase().includes(searchLower) ||
        deployment.description.toLowerCase().includes(searchLower) ||
        deployment.version.toLowerCase().includes(searchLower) ||
        deployment.tasks.some(t => t.title.toLowerCase().includes(searchLower))
      );
    }
    
    return true;
  });

  if (loading && !deployments.length) {
    return <LoadingState message="Chargement des déploiements..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  // Stats for header
  const stats = {
    planned: deployments.filter(d => d.status === 'planned').length,
    inProgress: deployments.filter(d => d.status === 'in-progress' || d.status === 'validating').length,
    completed: deployments.filter(d => d.status === 'deployed').length,
    readyTasks: tasksReadyForDeploy.length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <DeploymentHeader 
        stats={stats} 
        canCreate={canCreateDeployments}
        onCreateDeployment={() => setShowCreateModal(true)}
      />
      
      {/* Filters */}
      <DeploymentFilters 
        filters={filters}
        products={products}
        onFiltersChange={setFilters}
        onReset={() => setFilters({
          status: 'all',
          environment: 'all',
          product: 'all',
          search: '',
          dateRange: { start: '', end: '' }
        })}
      />
      
      {/* Ready Tasks */}
      {tasksReadyForDeploy.length > 0 && (
        <div className="w-full">
          <ReadyTasksList 
            tasks={tasksReadyForDeploy}
            products={products}
            canCreateDeployments={canCreateDeployments}
            onCreateDeployment={() => setShowCreateModal(true)}
          />
        </div>
      )}
      
      {/* Deployments List */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Liste des déploiements
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {filteredDeployments.length} déploiement{filteredDeployments.length !== 1 ? 's' : ''}
          </span>
        </div>
        
        <DeploymentList 
          deployments={filteredDeployments}
          products={products}
          selectedDeploymentId={selectedDeployment?.id}
          onSelectDeployment={setSelectedDeployment}
          onOpenChecklist={handleOpenChecklistModal}
        />
      </div>
      
      {/* Selected Deployment Details */}
      {selectedDeployment && (
        <div className="w-full">
          <DeploymentDetails 
            deployment={selectedDeployment}
            product={products.find(p => p.id === selectedDeployment.productId)}
            isAdmin={isAdmin}
            onUpdate={handleUpdateDeployment}
            onChecklistItemUpdate={handleChecklistItemUpdate}
            onClose={() => setSelectedDeployment(null)}
          />
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreateDeploymentModal 
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateDeployment}
          products={products}
          readyTasks={tasksReadyForDeploy}
          deploymentEnvironments={[
            { id: 'staging', name: 'Pré-production' },
            { id: 'production', name: 'Production' }
          ]}
        />
      )}
      
      {/* Checklist Modal */}
      {checklistModalDeployment && (
        <ChecklistModal 
          deployment={checklistModalDeployment}
          onClose={() => setChecklistModalDeployment(null)}
          onChecklistItemUpdate={handleChecklistItemUpdate}
          isAdmin={isAdmin}
        />
      )}
    </div>
  );
};

export default ProductionDeployment;