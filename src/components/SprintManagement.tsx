// src/components/SprintManagement.tsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";                 // ✅ AJOUT ICI
import { useAuth } from '../contexts/AuthContext';
import { sprintService } from '../services/sprintService';
import { productService } from '../services/productService';
import { taskService } from '../services/taskService';
import type { Sprint } from '../types/sprint';
import type { Product } from '../types/product';
import type { Task } from '../types/task';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

// Import des composants internes de sprint
import SprintHeader from './sprint/SprintHeader';
import SprintFilters from './sprint/SprintFilters';
import SprintList from './sprint/SprintList';
import SprintBoard from './sprint/SprintBoard';
import SprintDetails from './sprint/SprintDetails';
import CreateSprintModal from './sprint/modals/CreateSprintModal';
import AddTaskToSprintModal from './sprint/modals/AddTaskToSprintModal';

const SprintManagement: React.FC = () => {
  const navigate = useNavigate();                                // ✅ AJOUT ICI
  const { userProfile } = useAuth();

  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [availableTasks, setAvailableTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'board'>('board');
  const [selectedSprint, setSelectedSprint] = useState<Sprint | null>(null);

  // États pour les modales
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);

  // États pour les filtres
  const [filters, setFilters] = useState({
    status: 'all' as 'all' | Sprint['status'],
    product: 'all',
    dateRange: {
      start: '',
      end: ''
    },
    search: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  const isAdmin =
    userProfile?.role === 'admin' ||
    userProfile?.role === 'superadmin' ||
    userProfile?.role === 'manager';

  const canManageSprints =
    isAdmin || userProfile?.permissions?.includes('manage_sprints');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sprintsData, productsData, tasksData] = await Promise.all([
        sprintService.getAllSprints(),
        productService.getAllProducts(),
        taskService.getAllTasks()
      ]);

      setSprints(sprintsData);
      setProducts(productsData);

      // Filtrer les tâches non encore dans un sprint
      const tasksInSprints = new Set<string>();
      sprintsData.forEach(sprint => {
        sprint.tasks.forEach(task => {
          tasksInSprints.add(task.taskId);
        });
      });

      const availableTasks = tasksData.filter(task =>
        !tasksInSprints.has(task.id) &&
        task.status !== 'done' &&
        task.status !== 'archived'
      );

      setAvailableTasks(availableTasks);
      setError(null);
    } catch (err) {
      console.error('Error loading sprint data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSprint = async (data: Omit<Sprint, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!userProfile?.uid) return;

    try {
      setLoading(true);
      await sprintService.createSprint(data, userProfile.uid);
      await loadData();
      setShowCreateModal(false);
    } catch (err) {
      console.error('Error creating sprint:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSprint = async (sprintId: string, updates: Partial<Sprint>) => {
    if (!userProfile?.uid) return;

    try {
      setLoading(true);
      await sprintService.updateSprint(sprintId, updates, userProfile.uid);
      await loadData();

      if (selectedSprint?.id === sprintId) {
        const updatedSprint = await sprintService.getSprint(sprintId);
        setSelectedSprint(updatedSprint);
      }
    } catch (err) {
      console.error('Error updating sprint:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTaskToSprint = async (sprintId: string, taskId: string, storyPoints: number) => {
    if (!userProfile?.uid) return;

    try {
      setLoading(true);
      await sprintService.addTaskToSprint(sprintId, taskId, storyPoints, userProfile.uid);
      await sprintService.updateSprintProgress(sprintId);
      await loadData();
      setShowAddTaskModal(false);

      if (selectedSprint?.id === sprintId) {
        const updatedSprint = await sprintService.getSprint(sprintId);
        setSelectedSprint(updatedSprint);
      }
    } catch (err) {
      console.error('Error adding task to sprint:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveTaskFromSprint = async (sprintId: string, taskId: string) => {
    if (!userProfile?.uid || !canManageSprints) return;

    try {
      setLoading(true);
      await sprintService.removeTaskFromSprint(sprintId, taskId, userProfile.uid);
      await sprintService.updateSprintProgress(sprintId);
      await loadData();

      if (selectedSprint?.id === sprintId) {
        const updatedSprint = await sprintService.getSprint(sprintId);
        setSelectedSprint(updatedSprint);
      }
    } catch (err) {
      console.error('Error removing task from sprint:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTaskStatus = async (sprintId: string, taskId: string, newStatus: string) => {
    if (!userProfile?.uid) return;

    try {
      setLoading(true);

      await taskService.updateTask(taskId, { status: newStatus });
      await sprintService.updateSprintProgress(sprintId);
      await loadData();

      if (selectedSprint?.id === sprintId) {
        const updatedSprint = await sprintService.getSprint(sprintId);
        setSelectedSprint(updatedSprint);
      }
    } catch (err) {
      console.error('Error updating task status or sprint progress:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartSprint = async (sprintId: string) => {
    if (!userProfile?.uid || !canManageSprints) return;

    try {
      setLoading(true);
      await sprintService.updateSprint(sprintId, { status: 'active' }, userProfile.uid);
      await sprintService.notifySprintStarted(sprintId);
      await loadData();
    } catch (err) {
      console.error('Error starting sprint:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSprint = async (sprintId: string) => {
    if (!userProfile?.uid || !canManageSprints) return;

    try {
      setLoading(true);
      await sprintService.updateSprint(sprintId, { status: 'completed' }, userProfile.uid);
      await sprintService.updateSprintProgress(sprintId);
      await loadData();
    } catch (err) {
      console.error('Error completing sprint:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRetrospective = async (
    sprintId: string,
    retrospective: { wentWell: string[]; toImprove: string[]; actionItems: string[] }
  ) => {
    if (!userProfile?.uid) return;

    try {
      setLoading(true);
      await sprintService.updateSprintRetrospective(sprintId, retrospective, userProfile.uid);

      if (selectedSprint?.id === sprintId) {
        const updatedSprint = await sprintService.getSprint(sprintId);
        setSelectedSprint(updatedSprint);
      }
    } catch (err) {
      console.error('Error updating retrospective:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSprints = sprints.filter(sprint => {
    if (filters.status !== 'all' && sprint.status !== filters.status) {
      return false;
    }

    if (filters.product !== 'all' && sprint.productId !== filters.product) {
      return false;
    }

    if (filters.dateRange.start) {
      const startDate = new Date(filters.dateRange.start);
      if (sprint.startDate.toDate() < startDate) return false;
    }

    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end);
      if (sprint.endDate.toDate() > endDate) return false;
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const nameMatch = sprint.name.toLowerCase().includes(searchLower);
      const goalMatch = sprint.goal.toLowerCase().includes(searchLower);
      const taskMatch = sprint.tasks.some(task =>
        task.title.toLowerCase().includes(searchLower)
      );

      return nameMatch || goalMatch || taskMatch;
    }

    return true;
  });

  const isTaskCompleted = (status: string): boolean => {
    return ['done', 'approved', 'staging', 'production'].includes(status);
  };

  const sprintStats = {
    activeSprints: sprints.filter(s => s.status === 'active').length,
    planningSprints: sprints.filter(s => s.status === 'planning').length,
    completedSprints: sprints.filter(s => s.status === 'completed').length,
    totalTasks: sprints.reduce((sum, s) => sum + s.tasks.length, 0),
    averageProgress:
      sprints.length > 0
        ? sprints.reduce((sum, s) => sum + s.progress, 0) / sprints.length
        : 0
  };

  if (loading && !sprints.length) {
    return <LoadingState message="Chargement des sprints..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <SprintHeader
        stats={sprintStats}
        canManageSprints={canManageSprints}
        onCreateSprint={() => setShowCreateModal(true)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}

        // 🔥🔥 Nouvelle logique React Router
        onOpenMapping={() => window.open("/sprint-mapping", "_blank")}
    // ✅ AJOUT FINAL
      />

      {/* Filtres */}
      <SprintFilters
        filters={filters}
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
        onFiltersChange={setFilters}
        onReset={() =>
          setFilters({
            status: 'all',
            product: 'all',
            dateRange: { start: '', end: '' },
            search: ''
          })
        }
        products={products}
      />

      {/* Contenu principal */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Liste ou tableau de sprints */}
        <div className={`${selectedSprint ? 'lg:w-1/2' : 'w-full'}`}>
          {viewMode === 'list' ? (
            <SprintList
              sprints={filteredSprints}
              products={products}
              isAdmin={isAdmin}
              onViewSprint={setSelectedSprint}
              onStartSprint={handleStartSprint}
              onCompleteSprint={handleCompleteSprint}
              selectedSprintId={selectedSprint?.id}
              isTaskCompleted={isTaskCompleted}
              onUpdateTaskStatus={handleUpdateTaskStatus}
            />
          ) : (
            <SprintBoard
              sprints={filteredSprints}
              products={products}
              isAdmin={isAdmin}
              onViewSprint={setSelectedSprint}
              onStartSprint={handleStartSprint}
              onCompleteSprint={handleCompleteSprint}
              onUpdateSprint={handleUpdateSprint}
              selectedSprintId={selectedSprint?.id}
              isTaskCompleted={isTaskCompleted}
              onUpdateTaskStatus={handleUpdateTaskStatus}
            />
          )}
        </div>

        {/* Détails du sprint sélectionné */}
        {selectedSprint && (
          <div className="lg:w-1/2">
            <SprintDetails
              sprint={selectedSprint}
              product={products.find(p => p.id === selectedSprint.productId)}
              canManageSprints={canManageSprints}
              onClose={() => setSelectedSprint(null)}
              onAddTask={() => setShowAddTaskModal(true)}
              onRemoveTask={taskId =>
                handleRemoveTaskFromSprint(selectedSprint.id, taskId)
              }
              onUpdateSprint={updates =>
                handleUpdateSprint(selectedSprint.id, updates)
              }
              onUpdateRetrospective={retrospective =>
                handleUpdateRetrospective(selectedSprint.id, retrospective)
              }
              onStartSprint={() => handleStartSprint(selectedSprint.id)}
              onCompleteSprint={() => handleCompleteSprint(selectedSprint.id)}
              onUpdateTaskStatus={handleUpdateTaskStatus}
            />
          </div>
        )}
      </div>

      {/* Modales */}
      {showCreateModal && (
        <CreateSprintModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateSprint}
          products={products}
        />
      )}

      {showAddTaskModal && selectedSprint && (
        <AddTaskToSprintModal
          sprint={selectedSprint}
          availableTasks={availableTasks}
          onClose={() => setShowAddTaskModal(false)}
          onSubmit={(taskId, storyPoints) =>
            handleAddTaskToSprint(selectedSprint.id, taskId, storyPoints)
          }
        />
      )}
    </div>
  );
};

export default SprintManagement;
