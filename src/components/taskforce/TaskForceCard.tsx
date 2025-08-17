import React from 'react';
import { Clock, Check, ArrowRight, Edit2, Package, Maximize2 } from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';

interface TaskForceCardProps {
  task: Task;
  products: Product[];
  onTaskEdit: (task: Task) => void;
  onStatusChange: (task: Task, newStatus: Task['status']) => void;
  onFullScreen: (task: Task) => void;
  getTaskDaysRemaining: (dueDate: any) => number;
}

const TaskForceCard: React.FC<TaskForceCardProps> = ({
  task,
  products,
  onTaskEdit,
  onStatusChange,
  onFullScreen,
  getTaskDaysRemaining
}) => {
  const daysRemaining = getTaskDaysRemaining(task.dueDate);
  const product = products.find(p => p.id === task.productId);
  const isOverdue = daysRemaining < 0 && task.status !== 'done';
  
  // Get the next logical status based on current status
  const getNextStatus = (): Task['status'] | null => {
    switch(task.status) {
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
    <div 
      className={`border rounded-lg overflow-hidden ${
        isOverdue 
          ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20' 
          : task.priority === 'high'
          ? 'border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-900/20'
          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
      }`}
    >
      <div className="p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-2 sm:mb-4">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h3 className="task-title task-title-sm task-title-clamp-2 font-medium text-gray-900 dark:text-white" title={task.title}>{task.title}</h3>
              <div className="flex flex-wrap gap-1">
                <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-xs ${
                  task.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                  task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                  'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                }`}>
                  {task.priority}
                </span>
                {isOverdue && (
                  <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 rounded-full text-xs">
                    {Math.abs(daysRemaining)}j retard
                  </span>
                )}
              </div>
            </div>
            
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1 sm:mt-2 line-clamp-2">{task.description}</p>
            
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2 text-xs sm:text-sm">
              <div className="text-gray-500 dark:text-gray-400">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 inline-block mr-1" />
                {isOverdue 
                  ? <span className="text-red-600 dark:text-red-400 text-xs sm:text-sm">
                      {new Date(task.dueDate.seconds * 1000).toLocaleDateString()}
                    </span>
                  : <span className="text-xs sm:text-sm">
                      {new Date(task.dueDate.seconds * 1000).toLocaleDateString()}
                    </span>
                }
              </div>
              {product && (
                <div className="text-gray-500 dark:text-gray-400 text-xs truncate max-w-[150px] sm:max-w-none">
                  <Package className="w-3 h-3 sm:w-4 sm:h-4 inline-block mr-1" />
                  {product.name}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex mt-2 sm:mt-0 sm:ml-4 items-center">
            <div className="flex -space-x-1">
              {task.assignees.slice(0, 3).map((assignee, index) => (
                <img
                  key={index}
                  src={assignee.avatar}
                  alt={assignee.name}
                  title={assignee.name}
                  className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-white dark:border-gray-800"
                />
              ))}
              {task.assignees.length > 3 && (
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-800 flex items-center justify-center">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-300">+{task.assignees.length - 3}</span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="mt-2 sm:mt-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-gray-600 dark:text-gray-400">Progression</span>
            <span className="font-medium text-gray-900 dark:text-white">{task.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full ${
                task.status === 'done' ? 'bg-green-500' :
                isOverdue ? 'bg-red-500' :
                task.priority === 'high' ? 'bg-orange-500' :
                'bg-blue-500'
              }`}
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
        
        <div className="flex flex-wrap justify-end mt-3">
          {/* Quick Actions - more compact on mobile */}
          <div className="flex items-center gap-1 sm:gap-2">
            {nextStatus && (
              <button
                onClick={() => onStatusChange(task, nextStatus)}
                className="p-1.5 sm:p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded"
                title={`Passer à ${nextStatus}`}
              >
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
            
            {task.status !== 'done' && (
              <button
                onClick={() => onStatusChange(task, 'done')}
                className="p-1.5 sm:p-2 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded"
                title="Marquer comme terminé"
              >
                <Check className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
            
            <button
              onClick={() => onFullScreen(task)}
              className="p-1.5 sm:p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              title="Vue plein écran"
            >
              <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            
            <button
              onClick={() => onTaskEdit(task)}
              className="p-1.5 sm:p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              title="Modifier"
            >
              <Edit2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskForceCard;