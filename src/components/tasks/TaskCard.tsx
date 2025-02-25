import React from 'react';
import { Clock, Eye, Edit2, Trash2, Package } from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';

interface TaskCardProps {
  task: Task;
  product?: Product;
  isViewer: boolean;
  isSuperAdmin: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  product,
  isViewer,
  isSuperAdmin,
  onView,
  onEdit,
  onDelete
}) => {
  return (
    <div className="border border-gray-100 dark:border-gray-700 rounded-lg p-4 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/5 transition-shadow">
      {/* En-tête de la carte */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <h3 className="font-medium text-gray-900 dark:text-white line-clamp-2">{task.title}</h3>
          <div className="flex flex-col gap-1">
            <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${
              task.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
              task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
              'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
            }`}>
              {task.priority}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${
              task.status === 'done' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
              task.status === 'in-progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
              task.status === 'review' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' :
              'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
            }`}>
              {task.status}
            </span>
          </div>
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{task.description}</p>
      </div>

      {/* Informations du projet */}
      {product && (
        <div className="flex items-center gap-2 mt-3 text-sm text-gray-600 dark:text-gray-400">
          <Package className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
          <span className="truncate">{product.name}</span>
        </div>
      )}

      {/* Dates */}
      <div className="flex items-center gap-2 mt-2 text-sm text-gray-600 dark:text-gray-400">
        <Clock className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
        <span className="whitespace-nowrap">
          {new Date(task.dueDate.seconds * 1000).toLocaleDateString()}
        </span>
      </div>

      {/* Barre de progression */}
      {task.progress !== undefined && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>Progression</span>
            <span>{task.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all ${
                task.progress >= 80 ? 'bg-green-500' :
                task.progress >= 40 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Assignés */}
      <div className="mt-3 flex items-center justify-between">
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
  );
};

export default TaskCard;