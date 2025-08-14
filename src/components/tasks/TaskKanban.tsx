// src/components/tasks/TaskKanban.tsx

import React from 'react';
import { CheckSquare } from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';
import TaskCard from './TaskCard';
import { TASK_STATUS_LABELS } from '../../types/task'; // AJOUTÉ: Import pour les labels des statuts

interface TaskKanbanProps {
  tasks: {
    todo: Task[];
    inProgress: Task[];
    review: Task[];
    testing: Task[];
    approved: Task[];
    staging: Task[];
    production: Task[];
    done: Task[];
    archived?: Task[];
  };
  products: Product[];
  isViewer: boolean;
  isSuperAdmin: boolean;
  onViewTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onFullScreenTask?: (task: Task) => void;
  // MODIFIÉ: S'assure que newStatus est de type Task['status']
  onStatusChange: (task: Task, newStatus: Task['status']) => Promise<void>; 
}

const TaskKanban: React.FC<TaskKanbanProps> = ({
  tasks,
  products,
  isViewer,
  isSuperAdmin,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onFullScreenTask,
  onStatusChange
}) => {
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, newStatus: Task['status']) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    // MODIFIÉ: Utilise find pour chercher la tâche dans toutes les colonnes
    const task = Object.values(tasks).flat().find(t => t.id === taskId);
    
    if (task && task.status !== newStatus) {
      // Pas besoin de getProgressForStatus ici, car onStatusChange va déjà le gérer via Tasks.tsx
      onStatusChange(task, newStatus);
    }
  };

  // REMARQUE: getProgressForStatus ici n'est plus appelé par handleDrop.
  // La logique de calcul du progress est maintenant CENTRALISÉE dans taskService.ts et Tasks.tsx
  // Si tu as besoin d'une progression pour l'affichage uniquement dans ce composant, tu peux la conserver.
  // Sinon, tu peux la supprimer si elle n'est pas utilisée ailleurs.
  // Pour l'instant, je la laisse car elle est définie mais non appelée par la logique de drop modifiée.
  const getProgressForStatus = (status: Task['status']) => {
    switch (status) {
      case 'todo': return 0;
      case 'in-progress': return 25;
      case 'review': return 50;
      case 'testing': return 65;
      case 'approved': return 75;
      case 'staging': return 85;
      case 'production': return 95;
      case 'done':
      case 'archived': return 100;
      default: return 0;
    }
  };

  const isAllEmpty = Object.values(tasks).every(column => column.length === 0);

  if (isAllEmpty) {
    return (
      <div className="text-center py-12">
        <CheckSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">Aucune tâche ne correspond à vos critères</p>
      </div>
    );
  }

  // Merge production and done tasks into a single array
  // Si tu as 'done' comme statut terminal pour les tâches,
  // il est logique de les regrouper avec 'production' dans cette colonne.
  const productionAndDoneTasks = [...tasks.production, ...tasks.done];

  // Configuration des colonnes à afficher
  const columns = [
    { key: 'todo', title: 'À faire', color: 'bg-gray-400', tasks: tasks.todo },
    { key: 'inProgress', title: 'En cours', color: 'bg-blue-500', tasks: tasks.inProgress },
    { key: 'review', title: 'En révision', color: 'bg-purple-500', tasks: tasks.review },
    { key: 'testing', title: 'En test', color: 'bg-yellow-500', tasks: tasks.testing },
    { key: 'approved', title: 'Approuvé', color: 'bg-green-500', tasks: tasks.approved },
    { key: 'staging', title: 'Pré-production', color: 'bg-indigo-500', tasks: tasks.staging },
    // MODIFIÉ: Utilise la clé 'production' pour la colonne qui contient 'production' et 'done'
    { key: 'production', title: 'Production & Terminées', color: 'bg-teal-500', tasks: productionAndDoneTasks } 
  ];

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map(column => (
        <div key={column.key} className="flex-shrink-0 w-80">
          <div className="flex items-center justify-between mb-4 px-2">
            <h3 className="font-medium text-gray-700 dark:text-gray-300 flex items-center">
              <span className={`w-3 h-3 rounded-full ${column.color} mr-2`}></span>
              {column.title}
              <span className="ml-2 text-gray-500 dark:text-gray-400 text-sm">
                ({column.tasks.length})
              </span>
            </h3>
          </div>
          
          <div 
            className={`bg-gray-50 dark:bg-gray-700/30 rounded-lg overflow-hidden flex-1 min-h-[500px]`}
            onDragOver={handleDragOver}
            // MODIFIÉ: S'assure de passer le bon statut pour 'inProgress' (qui est 'in-progress' dans Task['status'])
            // et que la clé 'production' pour la colonne de 'productionAndDoneTasks'
            onDrop={(e) => {
              const newStatusForKey = column.key === 'inProgress' ? 'in-progress' : column.key as Task['status'];
              // Si la colonne est 'production', on peut la laisser sur 'production' ou la mettre sur 'done'
              // Je suggère 'production' pour le drop sur cette colonne.
              handleDrop(e, newStatusForKey === 'production' ? 'production' : newStatusForKey);
            }}
          >
            <div className="p-3 space-y-3">
              {column.tasks.length > 0 ? (
                column.tasks.map(task => (
                  <div 
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    className="group hover:shadow-md transition-shadow"
                  >
                    <TaskCard
                      task={task}
                      product={products.find(p => p.id === task.productId)}
                      isViewer={isViewer}
                      isSuperAdmin={isSuperAdmin}
                      onView={() => onViewTask(task)}
                      onEdit={() => onEditTask(task)}
                      onDelete={() => onDeleteTask(task.id)}
                      onFullScreen={onFullScreenTask ? () => onFullScreenTask(task) : undefined}
                      onStatusChange={newStatus => onStatusChange(task, newStatus)} // Propagera le statut
                    />
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center h-24 text-gray-400 dark:text-gray-500 text-sm">
                  Aucune tâche
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskKanban;