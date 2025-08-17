import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { taskService } from '../services/taskService';
import { productService } from '../services/productService';
import { teamService } from '../services/teamService';
import type { Task } from '../types/task';
import type { Product } from '../types/product';
import type { TeamMember } from '../types/team';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import EditTaskModal from './modals/EditTaskModal';
import CreateTaskModal from './modals/CreateTaskModal';

// Import custom components
import TaskForceHeader from './taskforce/TaskForceHeader';
import TaskForceInfoPanel from './taskforce/TaskForceInfoPanel';
import ModernTaskForceFilters from './taskforce/ModernTaskForceFilters';
import TaskForceList from './taskforce/TaskForceList';
import TaskForceKanban from './taskforce/TaskForceKanban';
import TaskForceFullScreen from './taskforce/TaskForceFullScreen';

// Import utils
import { 
  getTaskDaysRemaining, 
  sortAndFilterTasks, 
  groupTasksByStatus, 
  calculateTaskStats 
} from './taskforce/utils/taskUtils';

type ViewMode = 'list' | 'kanban';

const TaskForce: React.FC = () => {
  const { userProfile } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [showInfoPanel, setShowInfoPanel] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [fullScreenTask, setFullScreenTask] = useState<Task | null>(null);
  const [priorities] = useState<Record<string, number>>({
    high: 3,
    medium: 2,
    low: 1
  });

  // États des filtres
  const [filters, setFilters] = useState({
    showCompleted: false,
    showInProgress: true,
    showTodo: true,
    priority: 'all' as 'all' | 'high' | 'medium' | 'low',
    product: 'all' // Filtre par produit
  });

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tasksData, productsData, membersData] = await Promise.all([
        taskService.getAllTasks(),
        productService.getAllProducts(),
        teamService.getAllMembers()
      ]);
      setTasks(tasksData);
      setProducts(productsData);
      setTeamMembers(membersData);
      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      setLoading(true);
      await taskService.updateTask(taskId, updates);
      
      // If task is marked as completed, refresh all data to reflect XP changes
      if (updates.status === 'done') {
        await loadData();
      } else {
        // Just update the local state for other changes
        setTasks(prev => prev.map(task => 
          task.id === taskId ? { ...task, ...updates } : task
        ));
      }
      
      // Close modal if open
      setEditTask(null);
    } catch (err) {
      console.error('Error updating task:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickStatusChange = (task: Task, newStatus: Task['status']) => {
    // Update progress based on status
    const progress = newStatus === 'done' ? 100 : 
                    newStatus === 'review' ? 80 : 
                    newStatus === 'in-progress' ? 50 : 0;
    
    handleUpdateTask(task.id, { status: newStatus, progress });
  };

  const handleCreateUrgentTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setLoading(true);
      // Ensure the task has high priority
      const urgentTaskData = {
        ...taskData,
        priority: 'high' as const,
      };
      
      await taskService.createTask(urgentTaskData);
      await loadData();
      setShowCreateModal(false);
    } catch (err) {
      console.error('Error creating urgent task:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleFullScreenTask = (task: Task) => {
    setFullScreenTask(task);
  };

  // Filter and sort tasks
  const filteredTasks = sortAndFilterTasks(tasks, filters, searchQuery, priorities);
  
  // Group tasks by status for Kanban view
  const kanbanTasks = groupTasksByStatus(filteredTasks);

  // Calculate statistics
  const stats = calculateTaskStats(tasks);

  if (loading && !tasks.length) {
    return <LoadingState message="Chargement des tâches urgentes..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Component */}
      <TaskForceHeader
        stats={stats}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onAddUrgentTask={() => setShowCreateModal(true)}
      />

      {/* Info Panel Component */}
      <TaskForceInfoPanel
        showInfoPanel={showInfoPanel}
        onToggleInfoPanel={() => setShowInfoPanel(!showInfoPanel)}
      />

      {/* Filters Component */}
      <ModernTaskForceFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filters={filters}
        products={products}
        tasks={tasks}
        onFiltersChange={setFilters}
        showMobileFilters={showMobileFilters}
        onToggleMobileFilters={() => setShowMobileFilters(!showMobileFilters)}
      />

      {/* Task Views */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        {viewMode === 'list' && (
          <div className="p-3 sm:p-6 space-y-3 sm:space-y-4">
            <TaskForceList
              tasks={filteredTasks}
              products={products}
              onTaskEdit={setEditTask}
              onStatusChange={handleQuickStatusChange}
              onFullScreen={handleFullScreenTask}
              getTaskDaysRemaining={getTaskDaysRemaining}
            />
          </div>
        )}

        {viewMode === 'kanban' && (
          <div className="p-3 sm:p-6 overflow-x-auto">
            <TaskForceKanban
              kanbanTasks={kanbanTasks}
              products={products}
              filters={filters}
              onTaskEdit={setEditTask}
              onStatusChange={handleQuickStatusChange}
              onFullScreen={handleFullScreenTask}
              getTaskDaysRemaining={getTaskDaysRemaining}
            />
          </div>
        )}
      </div>

      {/* Full Screen Modal */}
      {fullScreenTask && (
        <TaskForceFullScreen
          task={fullScreenTask}
          products={products}
          teamMembers={teamMembers}
          onClose={() => setFullScreenTask(null)}
          onEdit={setEditTask}
          onStatusChange={handleQuickStatusChange}
          getTaskDaysRemaining={getTaskDaysRemaining}
        />
      )}

      {/* Edit Task Modal */}
      {editTask && (
        <EditTaskModal
          task={editTask}
          teamMembers={teamMembers}
          products={products}
          onClose={() => setEditTask(null)}
          onSubmit={handleUpdateTask}
          loading={loading}
        />
      )}

      {/* Create Urgent Task Modal */}
      {showCreateModal && (
        <CreateTaskModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateUrgentTask}
          loading={loading}
          projectId="default"
          teamMembers={teamMembers}
          products={products}
          isUrgent={true}
        />
      )}
    </div>
  );
};

export default TaskForce;