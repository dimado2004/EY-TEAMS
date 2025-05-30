import React from 'react';
import { Footprints as Sprint, CheckSquare, Play, ChevronRight, Calendar, Package, Info, Plus, Target, AlertTriangle } from 'lucide-react';
import type { Sprint as SprintType } from '../../types/sprint';
import type { Product } from '../../types/product';
import type { Task } from '../../types/task'; // AJOUTÉ: Importe le type Task
import { SPRINT_STATUS_LABELS, SPRINT_STATUS_COLORS } from '../../types/sprint';

interface SprintBoardProps {
  sprints: SprintType[];
  products: Product[];
  isAdmin: boolean;
  onViewSprint: (sprint: SprintType) => void;
  onStartSprint: (sprintId: string) => void;
  onCompleteSprint: (sprintId: string) => void;
  onUpdateSprint: (sprintId: string, updates: Partial<SprintType>) => void;
  selectedSprintId?: string;
  isTaskCompleted?: (status: string) => boolean;
  // AJOUTÉ: Prop pour la mise à jour du statut de la tâche
  onUpdateTaskStatus: (sprintId: string, taskId: string, newStatus: Task['status']) => Promise<void>; 
}

const SprintBoard: React.FC<SprintBoardProps> = ({
  sprints,
  products,
  isAdmin,
  onViewSprint,
  onStartSprint,
  onCompleteSprint,
  onUpdateSprint,
  selectedSprintId,
  isTaskCompleted = (status) => status === 'done',
  onUpdateTaskStatus // AJOUTÉ: Récupère la prop (même si non utilisée directement ici pour l'instant)
}) => {
  // Regrouper les sprints par statut
  const sprintsByStatus = {
    planning: sprints.filter(sprint => sprint.status === 'planning'),
    active: sprints.filter(sprint => sprint.status === 'active'),
    completed: sprints.filter(sprint => sprint.status === 'completed'),
    cancelled: sprints.filter(sprint => sprint.status === 'cancelled')
  };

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
  
  // MODIFIÉ: Configuration des colonnes à afficher. Ces colonnes sont pour les Sprints, pas les Tâches
  const columns = [
    { key: 'planning', title: 'En planification', color: 'bg-blue-500', sprints: sprintsByStatus.planning },
    { key: 'active', title: 'En cours', color: 'bg-green-500', sprints: sprintsByStatus.active },
    { key: 'completed', title: 'Terminé', color: 'bg-purple-500', sprints: sprintsByStatus.completed },
  ];

  // Vérifier si le tableau de sprints est vide
  const isEmpty = columns.every(column => column.sprints.length === 0);

  if (isEmpty) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 text-center">
        <Sprint className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Aucun sprint trouvé</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6">
          Commencez par créer un nouveau sprint pour planifier votre cycle de développement.
        </p>
        {isAdmin && (
          <button
            onClick={() => {}} // Cette fonction devrait probablement appeler onCreateSprint passée via les props si elle existe
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            <Plus className="w-4 h-4" />
            Créer un sprint
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-6 pb-4 min-w-max">
        {columns.map(column => (
          <div key={column.key} className="flex-shrink-0 w-80">
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="font-medium text-gray-900 dark:text-white flex items-center">
                <span className={`w-3 h-3 rounded-full ${column.color} mr-2`}></span>
                {column.title}
                <span className="ml-2 text-gray-500 dark:text-gray-400 text-sm">
                  ({column.sprints.length}) {/* MODIFIÉ: Utilise column.sprints.length */}
                </span>
              </h3>
            </div>
            
            <div 
              className={`bg-gray-50 dark:bg-gray-700/30 rounded-lg overflow-hidden flex-1 min-h-[500px]`}
              // PAS DE DRAG/DROP pour les SPRINTS eux-mêmes. Si c'est pour les tâches, la logique doit être dans TaskCard.
              // J'ai enlevé la logique de drag/drop pour la colonne de sprint, car c'est généralement pour les tâches.
              // Si tu as un drag/drop pour les Sprints entre colonnes, la logique doit être réécrite pour les Sprints.
            >
              <div className="p-3 space-y-3">
                {column.sprints.length > 0 ? ( // MODIFIÉ: Itère sur column.sprints
                  column.sprints.map(sprint => {
                    const product = products.find(p => p.id === sprint.productId);
                    
                    // IMPORTANT: Cette ligne calcule les tâches complétées LOCALEMENT pour l'affichage de la CARD
                    // Le sprint.progress DOIT être mis à jour par sprintService.updateSprintProgress
                    const completedTasks = sprint.tasks.filter(task => isTaskCompleted(task.status));
                    
                    return (
                      <div
                        key={sprint.id}
                        // PAS DE DRAG/DROP pour les SPRINTS eux-mêmes, si c'est pour les tâches
                        className={`p-4 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer ${
                          selectedSprintId === sprint.id 
                            ? 'border-purple-500 dark:border-purple-400 ring-1 ring-purple-500 dark:ring-purple-400' 
                            : 'border-gray-200'
                        }`}
                        onClick={() => onViewSprint(sprint)}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-medium text-gray-900 dark:text-white text-lg">{sprint.name}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            SPRINT_STATUS_COLORS[sprint.status].bg
                          } ${SPRINT_STATUS_COLORS[sprint.status].text}`}>
                            {SPRINT_STATUS_LABELS[sprint.status]}
                          </span>
                        </div>
                        
                        <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                          {sprint.goal}
                        </p>
                        
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(sprint.startDate)} - {formatDate(sprint.endDate)}</span>
                          </div>
                        </div>
                        
                        {product && (
                          <div className="flex items-center gap-2 mb-3 text-sm text-gray-500 dark:text-gray-400">
                            <Package className="w-4 h-4" />
                            <span>{product.name}</span>
                          </div>
                        )}
                        
                        {/* Progression */}
                        <div className="mb-3">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-500 dark:text-gray-400">Progression</span>
                            <span className="font-medium text-gray-700 dark:text-gray-300">{sprint.progress.toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                            <div
                              className={`h-full rounded-full ${
                                sprint.status === 'completed' ? 'bg-purple-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${sprint.progress}%` }}
                            />
                          </div>
                        </div>
                        
                        {/* Tâches et actions */}
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {sprint.tasks.length} tâche{sprint.tasks.length !== 1 ? 's' : ''} 
                            {completedTasks.length > 0 && (
                              <span> • {completedTasks.length} terminée{completedTasks.length !== 1 ? 's' : ''}</span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {isAdmin && sprint.status === 'planning' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onStartSprint(sprint.id);
                                }}
                                className="p-1.5 text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 rounded-lg flex items-center gap-1"
                              >
                                <Play className="w-3 h-3" />
                                <span>Démarrer</span>
                              </button>
                            )}
                            
                            {isAdmin && sprint.status === 'active' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onCompleteSprint(sprint.id);
                                }}
                                className="p-1.5 text-xs bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 rounded-lg flex items-center gap-1"
                              >
                                <CheckSquare className="w-3 h-3" />
                                <span>Terminer</span>
                              </button>
                            )}
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewSprint(sprint);
                              }}
                              className="p-1.5 text-xs bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 rounded-lg flex items-center gap-1"
                            >
                              <Info className="w-3 h-3" />
                              <span>Détails</span>
                            </button>
                          </div>
                        </div>
                        
                        {/* Alerte pour les sprints sans tâches */}
                        {sprint.tasks.length === 0 && (
                          <div className="mt-3 flex items-center gap-2 text-xs text-yellow-600 dark:text-yellow-400">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Aucune tâche dans ce sprint</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="flex items-center justify-center h-24 text-gray-400 dark:text-gray-500 text-sm">
                    Aucun sprint
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SprintBoard;