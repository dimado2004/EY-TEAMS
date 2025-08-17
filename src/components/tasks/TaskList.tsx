import React from 'react';
import { Clock, Edit2, Eye, Trash2, Maximize2 } from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';

interface TaskListProps {
  tasks: Task[];
  products: Product[];
  isViewer: boolean;
  isSuperAdmin: boolean;
  onViewTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onFullScreenTask?: (task: Task) => void;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  products,
  isViewer,
  isSuperAdmin,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onFullScreenTask
}) => {
  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'todo': return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
      case 'in-progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'review': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'testing': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case 'approved': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'staging': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'production': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Aucune tâche ne correspond à vos critères</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tasks.map(task => (
        <div
          key={task.id}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
        >
          <div className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <h3 
                    className="task-title task-title-base task-title-clamp-2"
                    title={task.title}
                  >
                    {task.title}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex flex-col sm:flex-row gap-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    {task.dueDate && (
                      <>
                        <Clock className="w-4 h-4" />
                        <span>
                          {new Date(task.dueDate.seconds * 1000).toLocaleDateString()}
                          {new Date(task.dueDate.seconds * 1000) < new Date() && (
                            <span className="ml-2 text-red-600 dark:text-red-400">En retard</span>
                          )}
                        </span>
                      </>
                    )}
                  </div>

                  {task.productId && (
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {products.find(p => p.id === task.productId)?.name}
                    </div>
                  )}
                </div>

                {task.assignees.length > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {task.assignees.slice(0, 3).map((assignee, i) => (
                        <img
                          key={i}
                          src={assignee.avatar}
                          alt={assignee.name}
                          className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-800"
                          title={assignee.name}
                        />
                      ))}
                      {task.assignees.length > 3 && (
                        <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs text-gray-600 dark:text-gray-300 border-2 border-white dark:border-gray-800">
                          +{task.assignees.length - 3}
                        </div>
                      )}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {task.assignees.map(a => a.name).join(', ')}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 mt-4 sm:mt-0">
                {onFullScreenTask && (
                  <button
                    onClick={() => onFullScreenTask(task)}
                    className="p-2 text-gray-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                    title="Vue plein écran"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => onViewTask(task)}
                  className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Eye className="w-4 h-4" />
                </button>
                {!isViewer && (
                  <>
                    <button
                      onClick={() => onEditTask(task)}
                      className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {isSuperAdmin && (
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="p-2 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskList;