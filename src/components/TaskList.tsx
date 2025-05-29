import React from 'react';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import type { Task } from '../../types/task'; // Assure-toi que c'est bien '../../types/task'
import { TASK_STATUS_LABELS } from '../../types/task'; // AJOUTÉ: Importe les labels des statuts de tâche
import type { Product } from '../../types/product'; // AJOUTÉ: Import du type Product

interface TaskListProps {
  tasks: Task[];
  // AJOUTÉ: Props supplémentaires pour TaskList
  products: Product[];
  isViewer: boolean;
  isSuperAdmin: boolean;
  onViewTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  // AJOUTÉ: Prop pour gérer le changement de statut d'une tâche
  onStatusChange: (task: Task, newStatus: Task['status']) => Promise<void>; 
}

const TaskList: React.FC<TaskListProps> = ({ 
    tasks, 
    products, // Récupère la prop
    isViewer, // Récupère la prop
    isSuperAdmin, // Récupère la prop
    onViewTask, // Récupère la prop
    onEditTask, // Récupère la prop
    onDeleteTask, // Récupère la prop
    onStatusChange // Récupère la prop
}) => {
  const getPriorityIcon = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'medium':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    }
  };

  // AJOUTÉ: Fonction pour gérer le changement de statut via le sélecteur
  const handleLocalStatusChange = (e: React.ChangeEvent<HTMLSelectElement>, task: Task) => {
    const newStatus = e.target.value as Task['status'];
    // Appelle la prop onStatusChange passée depuis le composant parent (Tasks.tsx)
    onStatusChange(task, newStatus);
  };

  // AJOUTÉ: Fonction utilitaire pour formatter les dates
  const formatDate = (timestamp: any) => {
    if (timestamp && typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toLocaleDateString();
    }
    if (timestamp instanceof Date) { // Si c'est déjà un objet Date JS
      return timestamp.toLocaleDateString();
    }
    // Si c'est un timestamp Unix ou une chaîne valide
    try {
      const date = new Date(timestamp);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString();
      }
    } catch (e) {
      // Ignorer l'erreur
    }
    return 'N/A'; // Ou une autre valeur par défaut
  };

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <div key={task.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 dark:bg-gray-800 dark:border-gray-700"> {/* AJOUTÉ classes dark mode */}
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">{task.title}</h4> {/* AJOUTÉ classes dark mode */}
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{task.description}</p> {/* AJOUTÉ classes dark mode */}
            </div>
            <div className="flex items-center gap-3">
              {getPriorityIcon(task.priority)}
              {/* MODIFIÉ: Utilisation d'un select pour changer le statut */}
              <select
                value={task.status}
                onChange={(e) => handleLocalStatusChange(e, task)}
                className={`px-2 py-1 rounded-full text-xs font-medium border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white ${
                  task.status === 'done' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                  task.status === 'review' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' :
                  task.status === 'in-progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                  'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                }`}
              >
                {Object.entries(TASK_STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400"> {/* AJOUTÉ classes dark mode */}
            <span>Due {formatDate(task.dueDate)}</span> {/* MODIFIÉ: Utilise la fonction formatDate */}
            <div className="flex items-center gap-2">
              {/* NOTE: task.assignee est un champ non existant dans ton type Task.assignees,
                         c'est un tableau d'objets. Tu devrais itérer sur task.assignees
                         ou afficher le premier assignee si c'est ce que tu veux.
                         Je le remplace par un exemple plus robuste ici.
                */}
              {task.assignees && task.assignees.length > 0 ? (
                // Affiche le premier assigné ou itère sur tous
                <>
                  <img
                    src={task.assignees[0].avatar || "https://via.placeholder.com/150/0000FF/FFFFFF?text=A"} // Fallback image
                    alt={task.assignees[0].name}
                    className="w-6 h-6 rounded-full"
                  />
                  <span>{task.assignees[0].name}</span>
                </>
              ) : (
                <span>Non assigné</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskList;