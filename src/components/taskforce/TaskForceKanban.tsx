import React from 'react';
import { Zap } from 'lucide-react';
import { Task } from '../../types/task';
import { Product } from '../../types/product';
import TaskForceCard from './TaskForceCard';

interface TaskForceKanbanProps {
  kanbanTasks: {
    todo: Task[];
    inProgress: Task[];
    review: Task[];
    testing: Task[];
    approved: Task[];
    staging: Task[];
    production: Task[];
    done: Task[];
  };
  products: Product[];
  filters: {
    showTodo: boolean;
    showInProgress: boolean;
    showCompleted: boolean;
  };
  onTaskEdit: (task: Task) => void;
  onStatusChange: (task: Task, newStatus: Task['status']) => void;
  onFullScreen: (task: Task) => void;
  getTaskDaysRemaining: (dueDate: any) => number;
}

const TaskForceKanban: React.FC<TaskForceKanbanProps> = ({
  kanbanTasks,
  products,
  filters,
  onTaskEdit,
  onStatusChange,
  onFullScreen,
  getTaskDaysRemaining
}) => {

  const handleDrop = (e: React.DragEvent, newStatus: Task['status']) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    const task = Object.values(kanbanTasks).flat().find(t => t.id === taskId);
    if (task && task.status !== newStatus) {
      onStatusChange(task, newStatus);
    }
  };

  const isAllEmpty = Object.values(kanbanTasks).every(column => column.length === 0);

  if (isAllEmpty) {
    return (
      <div className="text-center py-8 sm:py-12">
        <Zap className="w-8 h-8 sm:w-12 sm:h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3 sm:mb-4" />
        <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base">Aucune tâche urgente ne correspond à vos critères</p>
      </div>
    );
  }

  // Merge production and done tasks - fix to handle potentially undefined arrays
  const productionAndDoneTasks = [...(kanbanTasks.production ?? []), ...(kanbanTasks.done ?? [])];

  // Configuration des colonnes
  const columns = [
    { 
      id: 'todo', 
      label: 'À faire', 
      color: 'bg-gray-400', 
      tasks: kanbanTasks.todo,
      show: filters.showTodo
    },
    { 
      id: 'inProgress', 
      label: 'En cours', 
      color: 'bg-blue-500', 
      tasks: kanbanTasks.inProgress,
      show: filters.showInProgress
    },
    { 
      id: 'review', 
      label: 'En revue', 
      color: 'bg-purple-500', 
      tasks: kanbanTasks.review,
      show: filters.showInProgress
    },
    { 
      id: 'testing', 
      label: 'En test', 
      color: 'bg-yellow-500', 
      tasks: kanbanTasks.testing,
      show: filters.showInProgress
    },
    { 
      id: 'approved', 
      label: 'Approuvé', 
      color: 'bg-green-500', 
      tasks: kanbanTasks.approved,
      show: filters.showInProgress
    },
    { 
      id: 'staging', 
      label: 'Pré-production', 
      color: 'bg-indigo-500', 
      tasks: kanbanTasks.staging,
      show: filters.showInProgress
    },
    { 
      id: 'production', 
      label: 'Production', 
      color: 'bg-teal-500', 
      tasks: productionAndDoneTasks,
      show: filters.showCompleted
    }
  ];
  
  // Filtrer les colonnes à afficher
  const visibleColumns = columns.filter(column => column.show);

  return (
    <div className="flex gap-3 sm:gap-6 overflow-x-auto pb-4">
      {visibleColumns.map(column => (
        <div key={column.id} className="flex-shrink-0 w-64 sm:w-80">
          <div className="flex items-center justify-between mb-2 sm:mb-4 px-2">
            <h3 className="font-medium text-gray-700 dark:text-gray-300 flex items-center text-xs sm:text-sm">
              <span className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${column.color} mr-1.5 sm:mr-2`}></span>
              {column.label}
              <span className="ml-1 sm:ml-2 text-gray-500 dark:text-gray-400 text-xs">
                ({column.tasks.length})
              </span>
            </h3>
          </div>
          
          <div 
            className="bg-gray-50 dark:bg-gray-700/30 rounded-lg overflow-hidden"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, column.id === 'inProgress' ? 'in-progress' : column.id as Task['status'])}
          >
            {column.tasks.length > 0 ? (
              <div className="p-2 sm:p-3 space-y-2 sm:space-y-3 min-h-[150px]">
                {column.tasks.map((task) => (
                  <div 
                    key={task.id}
                    className="group hover:shadow-md transition-shadow"
                    onDragStart={(e) => {
                      e.dataTransfer.setData('taskId', task.id);
                    }}
                    draggable
                  >
                    <TaskForceCard
                      task={task}
                      products={products}
                      onTaskEdit={onTaskEdit}
                      onStatusChange={onStatusChange}
                      onFullScreen={onFullScreen}
                      getTaskDaysRemaining={getTaskDaysRemaining}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-20 sm:h-24 text-gray-400 dark:text-gray-500 text-xs sm:text-sm">
                {!column.show ? "Filtré" : "Aucune tâche"}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskForceKanban;