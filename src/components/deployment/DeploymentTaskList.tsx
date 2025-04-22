import React from 'react';
import { Package } from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';

interface DeploymentTaskListProps {
  tasks: {
    taskId: string;
    title: string;
    priority: Task['priority'];
  }[];
  product?: Product;
}

const DeploymentTaskList: React.FC<DeploymentTaskListProps> = ({
  tasks,
  product
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tasks.map((task) => (
        <div
          key={task.taskId}
          className="p-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg"
        >
          <div className="flex justify-between items-start mb-3">
            <h3 className="font-medium text-gray-900 dark:text-white">{task.title}</h3>
            <span className={`px-2 py-1 rounded-full text-xs ${
              task.priority === 'high' ? 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300' :
              task.priority === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300' :
              'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
            }`}>
              {task.priority}
            </span>
          </div>
          {product && (
            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-2">
              <Package className="w-3 h-3" />
              <span>{product.name}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default DeploymentTaskList;