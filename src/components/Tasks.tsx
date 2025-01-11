import React, { useState, useEffect } from 'react';
import { Plus, CheckSquare, Clock, AlertTriangle, Eye, Edit2, Trash2 } from 'lucide-react';
import { taskService } from '../services/taskService';
import { teamService } from '../services/teamService';
import { productService } from '../services/productService';
import { useAuth } from '../contexts/AuthContext';
import type { Task } from '../types/task';
import type { TeamMember } from '../types/team';
import type { Product } from '../types/product';
import CreateTaskModal from './modals/CreateTaskModal';
import ViewTaskModal from './modals/ViewTaskModal';
import EditTaskModal from './modals/EditTaskModal';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

const Tasks: React.FC = () => {
  const { userProfile } = useAuth();
  const isSuperAdmin = userProfile?.role === 'superadmin';
  const isViewer = userProfile?.role === 'viewer';

  const [tasks, setTasks] = useState<Task[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [viewTask, setViewTask] = useState<Task | null>(null);
  const [editTask, setEditTask] = useState<Task | null>(null);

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
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditTask = async (taskId: string, taskData: Partial<Task>) => {
    try {
      setLoading(true);
      await taskService.updateTask(taskId, taskData);
      setTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, ...taskData } : task
      ));
      setEditTask(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
      return;
    }

    try {
      setLoading(true);
      await taskService.deleteTask(taskId);
      setTasks(prev => prev.filter(task => task.id !== taskId));
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !tasks.length) {
    return <LoadingState message="Chargement des tâches..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <CheckSquare className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Tâches</h2>
              <p className="text-blue-100">Gérez et suivez vos tâches</p>
            </div>
          </div>
          {!isViewer && (
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Nouvelle tâche
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Total</div>
            <div className="text-3xl font-bold">{tasks.length}</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">En cours</div>
            <div className="text-3xl font-bold">
              {tasks.filter(t => t.status === 'in-progress').length}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Terminées</div>
            <div className="text-3xl font-bold">
              {tasks.filter(t => t.status === 'done').length}
            </div>
          </div>
        </div>
      </div>

      {/* Liste des tâches */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          <div className="space-y-4">
            {tasks.map((task) => {
              const assignee = teamMembers.find(m => m.id === task.assigneeId);
              const product = products.find(p => p.id === task.productId);
              return (
                <div
                  key={task.id}
                  className="border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">{task.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                      
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-500">
                            Échéance : {task.dueDate.toDate().toLocaleDateString()}
                          </span>
                        </div>
                        {assignee && (
                          <div className="flex items-center gap-2">
                            <img
                              src={assignee.avatar}
                              alt={assignee.name}
                              className="w-6 h-6 rounded-full"
                            />
                            <span className="text-sm text-gray-600">{assignee.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        task.priority === 'high' ? 'bg-red-100 text-red-800' :
                        task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {task.priority}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        task.status === 'done' ? 'bg-green-100 text-green-800' :
                        task.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                        task.status === 'review' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {task.status}
                      </span>

                      {/* Actions */}
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => setViewTask(task)}
                          className="p-1 text-gray-400 hover:text-blue-600 rounded-lg"
                          title="Voir"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {!isViewer && (
                          <button
                            onClick={() => setEditTask(task)}
                            className="p-1 text-gray-400 hover:text-green-600 rounded-lg"
                            title="Modifier"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        {isSuperAdmin && (
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1 text-gray-400 hover:text-red-600 rounded-lg"
                            title="Supprimer"
                            disabled={loading}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAddModal && (
        <CreateTaskModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleCreateTask}
          loading={loading}
          projectId="default"
          teamMembers={teamMembers.map(m => ({ id: m.id, name: m.name }))}
          products={products}
        />
      )}

      {viewTask && (
        <ViewTaskModal
          task={viewTask}
          assignee={teamMembers.find(m => m.id === viewTask.assigneeId)}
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
    </div>
  );
};

export default Tasks;