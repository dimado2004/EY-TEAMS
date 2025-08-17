import React, { useState, useEffect } from 'react';
import { taskService } from '../services/taskService';
import { teamService } from '../services/teamService';
import { productService } from '../services/productService';
import { sprintService } from '../services/sprintService'; // AJOUTÉ: Import du sprintService
import { useAuth } from '../contexts/AuthContext';
import type { Task } from '../types/task';
import type { TeamMember } from '../types/team';
import type { Product } from '../types/product';
import CreateTaskModal from './modals/CreateTaskModal';
import ViewTaskModal from './modals/ViewTaskModal';
import EditTaskModal from './modals/EditTaskModal';
import TaskFullScreen from './tasks/TaskFullScreen';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import TaskHeader from './tasks/TaskHeader';
import ModernTaskFilters from './tasks/ModernTaskFilters';
import TaskList from './tasks/TaskList';
import TaskKanban from './tasks/TaskKanban';
import { Trash2, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Tasks: React.FC = () => {
  const { userProfile } = useAuth();
  const isSuperAdmin = userProfile?.role === 'superadmin';
  const isViewer = userProfile?.role === 'viewer';

  const [tasks, setTasks] = useState<Task[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('kanban');

  const [showAddModal, setShowAddModal] = useState(false);
  const [viewTask, setViewTask] = useState<Task | null>(null);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [fullScreenTask, setFullScreenTask] = useState<Task | null>(null);

  // États des filtres
  const [filters, setFilters] = useState({
    status: 'all' as 'all' | Task['status'],
    priority: 'all' as 'all' | Task['priority'],
    assignee: 'all',
    product: 'all', // Ajout du filtre par produit
    dateRange: 'all' as 'all' | 'today' | 'week' | 'overdue',
    search: '',
    showCompleted: true
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tasksData, membersData, productsData] = await Promise.all([
        taskService.getAllTasks(),
        teamService.getAllMembers(),
        productService.getAllProducts()
      ]);
      setTasks(tasksData);
      setTeamMembers(membersData);
      setProducts(productsData);
      setError(null);
    } catch (err) {
      console.error('Error loading tasks data:', err); // MODIFIÉ: message plus spécifique
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setLoading(true);
      const newTask = await taskService.createTask(taskData);
      setTasks(prev => [newTask, ...prev]);
      setShowAddModal(false);
      // AJOUTÉ: Si une nouvelle tâche est créée et qu'elle est déjà dans un sprint (peu probable à la création, mais possible si le champ sprintId est pré-rempli)
      if (newTask.sprintId) {
        await sprintService.updateSprintProgress(newTask.sprintId);
      }
    } catch (err) {
      console.error('Error creating task:', err); // MODIFIÉ: message plus spécifique
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditTask = async (taskId: string, taskData: Partial<Task>) => {
    try {
      setLoading(true);
      // MODIFIÉ: Capture la tâche complète retournée par taskService.updateTask
      const updatedTask = await taskService.updateTask(taskId, taskData);
      
      // La tâche mise à jour contient maintenant son sprintId correct, s'il existe
      if (updatedTask && updatedTask.sprintId) {
        await sprintService.updateSprintProgress(updatedTask.sprintId);
      }
      
      // Recharge toutes les données pour rafraîchir l'UI des tâches ET la progression du sprint
      await loadData(); 
      
      setEditTask(null);
    } catch (err) {
      console.error('Error updating task:', err); // MODIFIÉ: message plus spécifique
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (task: Task) => {
    if (!task || !task.id) {
      console.error('Tentative de suppression d\'une tâche invalide');
      toast.error('Erreur: tâche invalide');
      return;
    }

    try {
      setLoading(true);
      await taskService.deleteTask(task.id);
      
      // Mise à jour de l'état local des tâches
      setTasks(prev => prev.filter(t => t.id !== task.id));
      
      // Mise à jour des états de l'interface
      setTaskToDelete(null);
      
      // Si la tâche était en cours de visualisation ou d'édition, fermer les modales
      if (viewTask?.id === task.id) setViewTask(null);
      if (editTask?.id === task.id) setEditTask(null);
      
      toast.success('Tâche supprimée avec succès');
      
      // Recharger les données pour s'assurer de la synchronisation
      await loadData();
    } catch (error) {
      console.error('Erreur lors de la suppression de la tâche:', error);
      setError(error as Error);
      toast.error('Erreur lors de la suppression de la tâche');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (task: Task, newStatus: Task['status']) => {
    // La logique de calcul du progress est maintenant CENTRALISÉE dans taskService.ts,
    // donc pas besoin de la répéter ici. Il suffit de passer le nouveau statut.
    await handleEditTask(task.id, { 
      status: newStatus
      // Le champ 'progress' sera calculé et ajouté par taskService.updateTask
    });
  };

  const handleFullScreenTask = (task: Task) => {
    setFullScreenTask(task);
  };

  // Filtrage des tâches (inchangé)
  const filteredTasks = tasks.filter(task => {
    if (!filters.showCompleted && task.status === 'done') return false;
    if (filters.status !== 'all' && task.status !== filters.status) return false;
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
    if (filters.assignee !== 'all' && !task.assignees.some(a => a.id === filters.assignee)) return false;
    if (filters.product !== 'all' && task.productId !== filters.product) return false;

    if (filters.dateRange !== 'all') {
      const dueDate = new Date(task.dueDate.seconds * 1000);
      const now = new Date();
      switch (filters.dateRange) {
        case 'today':
          if (dueDate.toDateString() !== now.toDateString()) return false;
          break;
        case 'week':
          const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
          if (dueDate > weekFromNow || dueDate < now) return false;
          break;
        case 'overdue':
          if (dueDate >= now) return false;
          break;
      }
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        task.title.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower) ||
        task.assignees.some(a => a.name.toLowerCase().includes(searchLower)) ||
        (task.tags && task.tags.some(tag => tag.toLowerCase().includes(searchLower)))
      );
    }

    return true;
  });

  // Group tasks by status for Kanban view (inchangé)
  const kanbanTasks = {
    todo: filteredTasks.filter(task => task.status === 'todo'),
    inProgress: filteredTasks.filter(task => task.status === 'in-progress'),
    review: filteredTasks.filter(task => task.status === 'review'),
    testing: filteredTasks.filter(task => task.status === 'testing'),
    approved: filteredTasks.filter(task => task.status === 'approved'),
    staging: filteredTasks.filter(task => task.status === 'staging'),
    production: filteredTasks.filter(task => task.status === 'production' || task.status === 'done' || task.status === 'archived'),
    done: []
  };

  // Fonction de confirmation de suppression
  const onDeleteConfirm = (taskId: string) => {
    const taskToConfirm = tasks.find(t => t.id === taskId);
    if (!taskToConfirm) {
      console.error('Tâche non trouvée:', taskId);
      toast.error('Erreur: tâche non trouvée');
      return;
    }
    setTaskToDelete(taskToConfirm);
  };

  if (loading && !tasks.length) {
    return <LoadingState message="Chargement des tâches..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  const stats = {
    total: tasks.length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    overdue: tasks.filter(t => 
      t.status !== 'done' && t.status !== 'production' && t.status !== 'archived' && 
      new Date(t.dueDate.seconds * 1000) < new Date()
    ).length,
    completed: tasks.filter(t => t.status === 'done' || t.status === 'production' || t.status === 'archived').length
  };

  return (
    <div className="space-y-6">
      <TaskHeader
        totalTasks={stats.total}
        inProgressTasks={stats.inProgress}
        overdueTasks={stats.overdue}
        completedTasks={stats.completed}
        isViewer={isViewer}
        onAddTask={() => setShowAddModal(true)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <ModernTaskFilters
        filters={filters}
        teamMembers={teamMembers}
        products={products}
        tasks={tasks}
        onFiltersChange={setFilters}
        onReset={() => setFilters({
          status: 'all',
          priority: 'all',
          assignee: 'all',
          product: 'all',
          dateRange: 'all',
          search: '',
          showCompleted: true
        })}
      />

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <div className="p-6 overflow-auto">
          {viewMode === 'list' ? (
            <TaskList
              tasks={filteredTasks}
              products={products}
              isViewer={isViewer}
              isSuperAdmin={isSuperAdmin}
              onViewTask={setViewTask}
              onEditTask={setEditTask}
              onDeleteTask={onDeleteConfirm}
              onFullScreenTask={handleFullScreenTask}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <TaskKanban
              tasks={kanbanTasks}
              products={products}
              isViewer={isViewer}
              isSuperAdmin={isSuperAdmin}
              onViewTask={setViewTask}
              onEditTask={setEditTask}
              onDeleteTask={onDeleteConfirm}
              onFullScreenTask={handleFullScreenTask}
              onStatusChange={handleStatusChange}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      {showAddModal && (
        <CreateTaskModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleCreateTask}
          loading={loading}
          projectId="default"
          teamMembers={teamMembers}
          products={products}
        />
      )}

      {viewTask && (
        <ViewTaskModal
          task={viewTask}
          assignees={teamMembers.filter(m => viewTask.assignees.some(a => a.id === m.id))}
          product={products.find(p => p.id === viewTask.productId)}
          onClose={() => setViewTask(null)}
        />
      )}

      {editTask && (
        <EditTaskModal
          task={editTask}
          teamMembers={teamMembers}
          products={products}
          onClose={() => setEditTask(null)}
          onSubmit={handleEditTask}
          loading={loading}
        />
      )}

      {fullScreenTask && (
        <TaskFullScreen
          task={fullScreenTask}
          teamMembers={teamMembers}
          products={products}
          currentUserId={userProfile?.id || 'current-user-id'}
          currentUserName={userProfile?.name || 'Utilisateur actuel'}
          currentUserAvatar={userProfile?.avatar || 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png'}
          onClose={() => setFullScreenTask(null)}
          onUpdate={handleEditTask}
          loading={loading}
        />
      )}

      {/* Modal de confirmation de suppression */}
      {taskToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Confirmer la suppression
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Cette action est irréversible
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300">
                Vous êtes sur le point de supprimer la tâche "{taskToDelete.title}". Cette action ne pourra pas être annulée.
              </p>
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Détails de la tâche :
                </h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>Description : {taskToDelete.description || 'Non spécifié'}</li>
                  <li>Priorité : {taskToDelete.priority || 'Non spécifié'}</li>
                  <li>Statut : {taskToDelete.status || 'Non spécifié'}</li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/30 rounded-b-lg">
              <button
                onClick={() => setTaskToDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                onClick={() => handleDeleteTask(taskToDelete)}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {loading ? 'Suppression...' : 'Supprimer la tâche'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;