import React from 'react';
import { CheckSquare } from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';
import TaskCard from './TaskCard';

interface TaskListProps {
  tasks: Task[];
  products: Product[];
  isViewer: boolean;
  isSuperAdmin: boolean;
  onViewTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({
  tasks,
  products,
  isViewer,
  isSuperAdmin,
  onViewTask,
  onEditTask,
  onDeleteTask
}) => {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">Aucune tâche ne correspond à vos critères</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          product={products.find(p => p.id === task.productId)}
          isViewer={isViewer}
          isSuperAdmin={isSuperAdmin}
          onView={() => onViewTask(task)}
          onEdit={() => onEditTask(task)}
          onDelete={() => onDeleteTask(task.id)}
        />
      ))}
    </div>
  );
};

export default TaskList;