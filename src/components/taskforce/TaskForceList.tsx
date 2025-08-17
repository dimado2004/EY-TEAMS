import React from 'react';
import { Zap } from 'lucide-react';
import { Task } from '../../types/task';
import { Product } from '../../types/product';
import TaskForceCard from './TaskForceCard';

interface TaskForceListProps {
  tasks: Task[];
  products: Product[];
  onTaskEdit: (task: Task) => void;
  onStatusChange: (task: Task, newStatus: Task['status']) => void;
  onFullScreen: (task: Task) => void;
  getTaskDaysRemaining: (dueDate: any) => number;
}

const TaskForceList: React.FC<TaskForceListProps> = ({
  tasks,
  products,
  onTaskEdit,
  onStatusChange,
  onFullScreen,
  getTaskDaysRemaining
}) => {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-8 sm:py-12">
        <Zap className="w-8 h-8 sm:w-12 sm:h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3 sm:mb-4" />
        <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base">Aucune tâche urgente ne correspond à vos critères</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {tasks.map(task => (
        <TaskForceCard
          key={task.id}
          task={task}
          products={products}
          onTaskEdit={onTaskEdit}
          onStatusChange={onStatusChange}
          onFullScreen={onFullScreen}
          getTaskDaysRemaining={getTaskDaysRemaining}
        />
      ))}
    </div>
  );
};

export default TaskForceList;