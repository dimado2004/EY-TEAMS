import React from 'react';
import { Clock, Eye, Edit2, Trash2, Package, ArrowRight, CheckSquare, Maximize2 } from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';
import { TASK_STATUS_COLORS, TASK_STATUS_LABELS } from '../../types/task';

interface TaskCardProps {
  task: Task;
  product?: Product;
  isViewer: boolean;
  isSuperAdmin: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onFullScreen?: () => void;
  onStatusChange?: (newStatus: Task['status']) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  product,
  isViewer,
  isSuperAdmin,
  onView,
  onEdit,
  onDelete,
  onFullScreen,
  onStatusChange
}) => {
  const isOverdue = () => {
    const dueDate = new Date(task.dueDate.seconds * 1000);
    const now = new Date();
    return dueDate < now && !['done', 'production', 'archived'].includes(task.status);
  };

  const getDaysRemaining = () => {
    const dueDate = new Date(task.dueDate.seconds * 1000);
    const now = new Date();
    const diffTime = dueDate.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const daysRemaining = getDaysRemaining();
  const overdue = isOverdue();

  // Déterminer la prochaine étape logique selon le statut actuel
  const getNextStatus = (): Task['status'] | null => {
    switch (task.status) {
      case 'todo': return 'in-progress';
      case 'in-progress': return 'review';
      case 'review': return 'testing';
      case 'testing': return 'approved';
      case 'approved': return 'staging';
      case 'staging': return 'production';
      case 'production': return 'done';
      default: return null;
    }
  };

  const nextStatus = getNextStatus();

  return (
    <div className={`border dark:border-gray-700 rounded-lg p-4 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/5 transition-shadow bg-white dark:bg-gray-800 ${
      overdue ? 'border-red-300 dark:border-red-700' : 'border-gray-100'
    }`}>
      <div className="flex flex-col h-full">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 
              className="task-title task-title-sm task-title-clamp-2"
              title={task.title}
            >
              {task.title}
            </h3>
            
            <div className="flex flex-wrap gap-2 mt-2">
              <span className={`px-2 py-1 rounded-full text-xs ${
                task.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
              }`}>
                {task.priority}
              </span>
              
              <span className={`px-2 py-1 rounded-full text-xs ${
                TASK_STATUS_COLORS[task.status].bg
              } ${TASK_STATUS_COLORS[task.status].text}`}>
                {TASK_STATUS_LABELS[task.status]}
              </span>
              
              {overdue && (
                <span className="px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 rounded-full text-xs">
                  {Math.abs(daysRemaining)}j retard
                </span>
              )}
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-2">{task.description}</p>
          </div>
        </div>

        {/* Dates and Product */}
        <div className="mt-3 flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500" />
            <span className={overdue ? 'text-red-600 dark:text-red-400' : ''}>
              {new Date(task.dueDate.seconds * 1000).toLocaleDateString()}
            </span>
          </div>
          {product && (
            <div className="flex items-center gap-1 truncate">
              <Package className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
              <span className="truncate">{product.name}</span>
            </div>
          )}
        </div>

        {/* Progression */}
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-600 dark:text-gray-400">Progression</span>
            <span className="font-medium text-gray-900 dark:text-white">{task.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all ${
                task.progress >= 80 ? 'bg-green-500' :
                task.progress >= 40 ? 'bg-blue-500' :
                'bg-yellow-500'
              }`}
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>

        {/* Assignees */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex -space-x-2">
            {task.assignees.slice(0, 3).map((assignee, index) => (
              <img
                key={index}
                src={assignee.avatar}
                alt={assignee.name}
                className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-800"
                title={assignee.name}
              />
            ))}
            {task.assignees.length > 3 && (
              <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-800 flex items-center justify-center">
                <span className="text-xs text-gray-600 dark:text-gray-300">+{task.assignees.length - 3}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {onStatusChange && nextStatus && (
              <button
                onClick={() => onStatusChange(nextStatus)}
                className="p-1 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded"
                title={`Passer à ${TASK_STATUS_LABELS[nextStatus]}`}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            
            {onStatusChange && task.status !== 'done' && (
              <button
                onClick={() => onStatusChange('done')}
                className="p-1 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded"
                title="Marquer comme terminé"
              >
                <CheckSquare className="w-4 h-4" />
              </button>
            )}
            
            {onFullScreen && (
              <button
                onClick={onFullScreen}
                className="p-1 text-gray-400 hover:text-purple-600 dark:text-gray-500 dark:hover:text-purple-400 rounded-lg"
                title="Vue plein écran"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onView}
              className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded-lg"
              title="Voir"
            >
              <Eye className="w-4 h-4" />
            </button>
            {!isViewer && (
              <button
                onClick={onEdit}
                className="p-1 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 rounded-lg"
                title="Modifier"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            {isSuperAdmin && (
              <button
                onClick={onDelete}
                className="p-1 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 rounded-lg"
                title="Supprimer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;