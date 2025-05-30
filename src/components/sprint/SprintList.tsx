import React from 'react';
import { Footprints as SprintIcon, CheckSquare, Play, Calendar, Package, Users, ArrowRight, AlertTriangle } from 'lucide-react';
import type { Sprint } from '../../types/sprint';
import type { Product } from '../../types/product';
import type { Task } from '../../types/task'; // AJOUTÉ: Importe le type Task
import { SPRINT_STATUS_LABELS, SPRINT_STATUS_COLORS } from '../../types/sprint';

interface SprintListProps {
  sprints: Sprint[];
  products: Product[];
  isAdmin: boolean;
  onViewSprint: (sprint: Sprint) => void;
  onStartSprint: (sprintId: string) => void;
  onCompleteSprint: (sprintId: string) => void;
  selectedSprintId?: string;
  isTaskCompleted?: (status: string) => boolean;
  // AJOUTÉ: Prop pour la mise à jour du statut de la tâche
  onUpdateTaskStatus: (sprintId: string, taskId: string, newStatus: Task['status']) => Promise<void>;
}

const SprintList: React.FC<SprintListProps> = ({
  sprints,
  products,
  isAdmin,
  onViewSprint,
  onStartSprint,
  onCompleteSprint,
  selectedSprintId,
  isTaskCompleted = (status) => status === 'done',
  onUpdateTaskStatus // AJOUTÉ: Récupère la prop
}) => {
  // Fonction utilitaire pour formater les dates
  const formatDate = (timestamp: any) => {
    // AJOUTÉ: Vérification pour les Timestamps Firebase pour éviter l'erreur toDate
    if (timestamp && typeof timestamp.toDate === 'function') {
        return timestamp.toDate().toLocaleDateString();
    }
    if (timestamp) {
        try {
            const date = new Date(timestamp);
            if (!isNaN(date.getTime())) {
                return date.toLocaleDateString();
            }
        } catch (e) {}
    }
    return '';
  };
  
  // Vérifier si la liste est vide
  if (sprints.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 text-center">
        <SprintIcon className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Aucun sprint trouvé</h3>
        <p className="text-gray-500 dark:text-gray-400">
          Aucun sprint ne correspond à vos critères de recherche.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Sprint
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Produit
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Période
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Progression
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Tâches
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Statut
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {sprints.map((sprint) => {
              const product = products.find(p => p.id === sprint.productId);
              const completedTasks = sprint.tasks.filter(task => isTaskCompleted(task.status));
              
              return (
                <tr 
                  key={sprint.id}
                  className={`hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer ${
                    selectedSprintId === sprint.id ? 'bg-purple-50 dark:bg-purple-900/10' : ''
                  }`}
                  onClick={() => onViewSprint(sprint)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-start">
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{sprint.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{sprint.goal}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">{product?.name || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">{formatDate(sprint.startDate)}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{formatDate(sprint.endDate)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mr-2">
                        <div 
                          className={`h-full rounded-full ${
                            sprint.status === 'completed' ? 'bg-purple-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${sprint.progress}%` }}
                        />
                      </div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white w-9 text-right">
                        {sprint.progress.toFixed(0)}%
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">{completedTasks.length}/{sprint.tasks.length}</div>
                    {sprint.tasks.length === 0 && (
                      <div className="flex items-center gap-1 mt-1 text-xs text-yellow-600 dark:text-yellow-400">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Vide</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-medium rounded-full ${
                      SPRINT_STATUS_COLORS[sprint.status].bg
                    } ${SPRINT_STATUS_COLORS[sprint.status].text}`}>
                      {SPRINT_STATUS_LABELS[sprint.status]}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewSprint(sprint);
                        }}
                        className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                        title="Voir les détails"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      
                      {isAdmin && sprint.status === 'planning' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onStartSprint(sprint.id);
                          }}
                          className="text-gray-600 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400"
                          title="Démarrer le sprint"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                      )}
                      
                      {isAdmin && sprint.status === 'active' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onCompleteSprint(sprint.id);
                          }}
                          className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400"
                          title="Terminer le sprint"
                        >
                          <CheckSquare className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SprintList;