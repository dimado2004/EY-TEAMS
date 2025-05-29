import React, { useState } from 'react';
import { X, Calendar, Package, Target, Clock, CheckSquare, Plus, Play, Edit, Trash2, CheckCircle } from 'lucide-react';
import type { Sprint } from '../../types/sprint';
import type { Product } from '../../types/product';
import type { Task } from '../../types/task'; // AJOUTÉ: Importe le type Task
import { SPRINT_STATUS_LABELS, SPRINT_STATUS_COLORS } from '../../types/sprint';
import { TASK_STATUS_LABELS } from '../../types/task'; // AJOUTÉ: Importe les labels de statut de tâche

interface SprintDetailsProps {
  sprint: Sprint;
  product?: Product;
  canManageSprints: boolean;
  onClose: () => void;
  onAddTask: () => void;
  // MODIFIÉ: S'assure que onUpdateTaskStatus est bien passé
  onUpdateTaskStatus: (sprintId: string, taskId: string, newStatus: Task['status']) => Promise<void>; 
  onRemoveTask: (taskId: string) => void;
  onUpdateSprint: (updates: Partial<Sprint>) => void;
  onUpdateRetrospective: (retrospective: { wentWell: string[]; toImprove: string[]; actionItems: string[] }) => void;
  onStartSprint: () => void;
  onCompleteSprint: () => void;
}

const SprintDetails: React.FC<SprintDetailsProps> = ({
  sprint,
  product,
  canManageSprints,
  onClose,
  onAddTask,
  onRemoveTask,
  onUpdateSprint,
  onUpdateRetrospective,
  onStartSprint,
  onCompleteSprint,
  onUpdateTaskStatus // AJOUTÉ: Récupère la prop
}) => {
  const [editingGoal, setEditingGoal] = useState(false);
  const [sprintGoal, setSprintGoal] = useState(sprint.goal);
  
  // États pour la rétrospective
  const [editingRetrospective, setEditingRetrospective] = useState(false);
  const [retrospective, setRetrospective] = useState({
    wentWell: sprint.retrospective?.wentWell || [],
    toImprove: sprint.retrospective?.toImprove || [],
    actionItems: sprint.retrospective?.actionItems || []
  });
  const [newWentWell, setNewWentWell] = useState('');
  const [newToImprove, setNewToImprove] = useState('');
  const [newActionItem, setNewActionItem] = useState(''); // MODIFIÉ: Initialisation correcte

  // Formatter les dates
  const formatDate = (timestamp: any) => {
    // Vérifie si timestamp est un objet Timestamp Firebase avant d'appeler toDate()
    if (timestamp && typeof timestamp.toDate === 'function') {
        return timestamp.toDate().toLocaleDateString();
    }
    // Si c'est autre chose (ex: chaîne, Date JS), essaie de le convertir
    if (timestamp) {
        try {
            const date = new Date(timestamp);
            if (!isNaN(date.getTime())) { // Vérifie si la date est valide
                return date.toLocaleDateString();
            }
        } catch (e) {
            // Ignore l'erreur, retournera une chaîne vide ou ce qui est approprié
        }
    }
    return ''; // Retourne une chaîne vide si non valide
  };
  
  // Gérer la mise à jour du but du sprint
  const handleUpdateGoal = () => {
    if (sprintGoal.trim() === '') return;
    
    onUpdateSprint({ goal: sprintGoal });
    setEditingGoal(false);
  };

  // NOUVELLE FONCTION: Gérer le changement de statut d'une tâche
  const handleTaskStatusChange = async (taskId: string, newStatus: Task['status']) => {
    // Appelle la prop onUpdateTaskStatus passée depuis SprintManagement
    await onUpdateTaskStatus(sprint.id, taskId, newStatus);
  };

  // Ajouter un élément à la rétrospective
  const addRetrospectiveItem = (category: 'wentWell' | 'toImprove' | 'actionItems', value: string) => {
    if (value.trim() === '') return;
    
    setRetrospective(prev => ({
      ...prev,
      [category]: [...prev[category], value.trim()]
    }));
    
    // Réinitialiser le champ
    if (category === 'wentWell') setNewWentWell('');
    else if (category === 'toImprove') setNewToImprove('');
    else setNewActionItem('');
  };

  // Supprimer un élément de la rétrospective
  const removeRetrospectiveItem = (category: 'wentWell' | 'toImprove' | 'actionItems', index: number) => {
    setRetrospective(prev => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== index)
    }));
  };

  // Sauvegarder la rétrospective
  const saveRetrospective = () => {
    onUpdateRetrospective(retrospective);
    setEditingRetrospective(false);
  };

  // Vérifier si une tâche est considérée comme terminée
  const isTaskCompleted = (status: string): boolean => {
    return ['done', 'approved', 'staging', 'production'].includes(status);
  };

  // Calculer la progression des tâches (ceci est l'affichage local du nombre de tâches, pas le sprint.progress)
  const completedTasksCount = sprint.tasks.filter(task => isTaskCompleted(task.status)).length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      {/* En-tête */}
      <div className="bg-purple-600 dark:bg-purple-800 p-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Target className="w-6 h-6" />
          <h2 className="text-xl font-bold">{sprint.name}</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 text-xs rounded-full ${SPRINT_STATUS_COLORS[sprint.status].bg} ${SPRINT_STATUS_COLORS[sprint.status].text}`}>
            {SPRINT_STATUS_LABELS[sprint.status]}
          </span>
          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Contenu */}
      <div className="p-6">
        {/* Informations générales */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Période</div>
              <div className="font-medium text-gray-900 dark:text-white">
                {formatDate(sprint.startDate)} - {formatDate(sprint.endDate)}
              </div>
            </div>
          </div>
          
          {product && (
            <div className="flex items-center gap-3">
              <Package className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Produit</div>
                <div className="font-medium text-gray-900 dark:text-white">{product.name}</div>
              </div>
            </div>
          )}
        </div>

        {/* Objectif du sprint */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Objectif du sprint
            </h3>
            {canManageSprints && sprint.status === 'planning' && (
              <button
                onClick={() => setEditingGoal(true)}
                className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
          </div>
          
          {editingGoal ? (
            <div className="space-y-2">
              <textarea
                value={sprintGoal}
                onChange={(e) => setSprintGoal(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                rows={3}
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setEditingGoal(false)}
                  className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  Annuler
                </button>
                <button
                  onClick={handleUpdateGoal}
                  className="px-3 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Enregistrer
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
              <p className="text-gray-700 dark:text-gray-300">{sprint.goal}</p>
            </div>
          )}
        </div>

        {/* Progression */}
        <div className="mb-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            Progression
          </h3>
          
          <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-700 dark:text-gray-300">{completedTasksCount} sur {sprint.tasks.length} tâches complétées</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">{sprint.progress.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-4">
              <div
                className={`h-2.5 rounded-full ${
                  sprint.status === 'completed' ? 'bg-purple-500' : 'bg-green-500'
                }`}
                style={{ width: `${sprint.progress}%` }}
              />
            </div>
            
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <div>
                <span className="font-medium">{sprint.capacity}</span> story points
              </div>
              <div>
                <span className="font-medium">{sprint.tasks.length}</span> tâches
              </div>
              <div>
                {sprint.startDate && sprint.endDate && (
                  <span>
                    <Clock className="w-3 h-3 inline mr-1" />
                    {Math.ceil(
                      (sprint.endDate.toDate().getTime() - sprint.startDate.toDate().getTime()) / 
                      (1000 * 60 * 60 * 24)
                    )} jours
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tâches du sprint */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Tâches ({sprint.tasks.length})
            </h3>
            {canManageSprints && (sprint.status === 'planning' || sprint.status === 'active') && (
              <button
                onClick={onAddTask}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                <Plus className="w-4 h-4" />
                Ajouter une tâche
              </button>
            )}
          </div>
          
          {sprint.tasks.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
              <CheckSquare className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
              <p className="text-gray-500 dark:text-gray-400">Aucune tâche dans ce sprint</p>
              {canManageSprints && (sprint.status === 'planning' || sprint.status === 'active') && (
                <button
                  onClick={onAddTask}
                  className="mt-2 text-sm text-purple-600 dark:text-purple-400 hover:underline"
                >
                  Ajouter des tâches
                </button>
              )}
            </div>
          ) : (
            <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-100 dark:bg-gray-800">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tâche</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Points</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Statut</th>
                    {canManageSprints && (
                      <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-700 divide-y divide-gray-200 dark:divide-gray-700">
                  {sprint.tasks.map((task) => (
                    <tr key={task.taskId}>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{task.title}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-500 dark:text-gray-400">{task.storyPoints}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {/* MODIFIÉ: Ajout d'un sélecteur pour changer le statut de la tâche */}
                        {canManageSprints && (sprint.status === 'planning' || sprint.status === 'active') ? (
                          <select
                            value={task.status}
                            onChange={(e) => handleTaskStatusChange(task.taskId, e.target.value as Task['status'])}
                            className={`px-2 py-1 inline-flex text-xs leading-5 font-medium rounded-full border dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white ${
                              isTaskCompleted(task.status)
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                : task.status === 'in-progress'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {Object.entries(TASK_STATUS_LABELS).map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          // Affichage statique si non modifiable
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-medium rounded-full ${
                            isTaskCompleted(task.status)
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                              : task.status === 'in-progress'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                          }`}>
                            {TASK_STATUS_LABELS[task.status as Task['status']]}
                          </span>
                        )}
                      </td>
                      {canManageSprints && (
                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                          {(sprint.status === 'planning' || sprint.status === 'active') && (
                            <button
                              onClick={() => onRemoveTask(task.taskId)}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Rétrospective (visible seulement pour les sprints terminés) */}
        {sprint.status === 'completed' && (
          // ... (Le code de la rétrospective reste inchangé)
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                Rétrospective
              </h3>
              {canManageSprints && (
                <button
                  onClick={() => setEditingRetrospective(!editingRetrospective)}
                  className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300"
                >
                  <Edit className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {editingRetrospective ? (
              <div className="space-y-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
                {/* Ce qui a bien fonctionné */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Ce qui a bien fonctionné</h4>
                  <ul className="space-y-2 mb-2">
                    {retrospective.wentWell.map((item, index) => (
                      <li key={index} className="flex items-center justify-between bg-white dark:bg-gray-800 p-2 rounded">
                        <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                        <button
                          onClick={() => removeRetrospectiveItem('wentWell', index)}
                          className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newWentWell}
                      onChange={(e) => setNewWentWell(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Ajouter un point positif"
                      onKeyPress={(e) => e.key === 'Enter' && addRetrospectiveItem('wentWell', newWentWell)}
                    />
                    <button
                      onClick={() => addRetrospectiveItem('wentWell', newWentWell)}
                      className="px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>

                {/* Ce qui est à améliorer */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">À améliorer</h4>
                  <ul className="space-y-2 mb-2">
                    {retrospective.toImprove.map((item, index) => (
                      <li key={index} className="flex items-center justify-between bg-white dark:bg-gray-800 p-2 rounded">
                        <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                        <button
                          onClick={() => removeRetrospectiveItem('toImprove', index)}
                          className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newToImprove}
                      onChange={(e) => setNewToImprove(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Ajouter un point à améliorer"
                      onKeyPress={(e) => e.key === 'Enter' && addRetrospectiveItem('toImprove', newToImprove)}
                    />
                    <button
                      onClick={() => addRetrospectiveItem('toImprove', newToImprove)}
                      className="px-3 py-2 text-sm bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>

                {/* Points d'action */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Points d'action</h4>
                  <ul className="space-y-2 mb-2">
                    {retrospective.actionItems.map((item, index) => (
                      <li key={index} className="flex items-center justify-between bg-white dark:bg-gray-800 p-2 rounded">
                        <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                        <button
                          onClick={() => removeRetrospectiveItem('actionItems', index)}
                          className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newActionItem}
                      onChange={(e) => setNewActionItem(e.target.value)}
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                      placeholder="Ajouter un point d'action"
                      onKeyPress={(e) => e.key === 'Enter' && addRetrospectiveItem('actionItems', newActionItem)}
                    />
                    <button
                      onClick={() => addRetrospectiveItem('actionItems', newActionItem)}
                      className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Ajouter
                    </button>
                  </div>
                </div>

                <div className="flex justify-end gap-2 mt-4">
                  <button
                    onClick={() => setEditingRetrospective(false)}
                    className="px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={saveRetrospective}
                    className="px-3 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                    Enregistrer
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
                {(sprint.retrospective && (
                  sprint.retrospective.wentWell.length > 0 ||
                  sprint.retrospective.toImprove.length > 0 ||
                  sprint.retrospective.actionItems.length > 0
                )) ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Ce qui a bien fonctionné */}
                    <div>
                      <h4 className="text-sm font-medium text-green-600 dark:text-green-400 mb-2">Ce qui a bien fonctionné</h4>
                      <ul className="space-y-2">
                        {sprint.retrospective?.wentWell.map((item, index) => (
                          <li key={index} className="bg-green-50 dark:bg-green-900/10 p-2 rounded text-sm text-gray-700 dark:text-gray-300">
                            {item}
                          </li>
                        ))}
                        {sprint.retrospective?.wentWell.length === 0 && (
                          <li className="text-sm text-gray-500 dark:text-gray-400 italic">Aucun élément</li>
                        )}
                      </ul>
                    </div>

                    {/* À améliorer */}
                    <div>
                      <h4 className="text-sm font-medium text-yellow-600 dark:text-yellow-400 mb-2">À améliorer</h4>
                      <ul className="space-y-2">
                        {sprint.retrospective?.toImprove.map((item, index) => (
                          <li key={index} className="bg-yellow-50 dark:bg-yellow-900/10 p-2 rounded text-sm text-gray-700 dark:text-gray-300">
                            {item}
                          </li>
                        ))}
                        {sprint.retrospective?.toImprove.length === 0 && (
                          <li className="text-sm text-gray-500 dark:text-gray-400 italic">Aucun élément</li>
                        )}
                      </ul>
                    </div>

                    {/* Points d'action */}
                    <div>
                      <h4 className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2">Points d'action</h4>
                      <ul className="space-y-2">
                        {sprint.retrospective?.actionItems.map((item, index) => (
                          <li key={index} className="bg-blue-50 dark:bg-blue-900/10 p-2 rounded text-sm text-gray-700 dark:text-gray-300">
                            {item}
                          </li>
                        ))}
                        {sprint.retrospective?.actionItems.length === 0 && (
                          <li className="text-sm text-gray-500 dark:text-gray-400 italic">Aucun élément</li>
                        )}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-gray-500 dark:text-gray-400">Aucune rétrospective n'a été réalisée pour ce sprint.</p>
                    {canManageSprints && (
                      <button
                        onClick={() => setEditingRetrospective(true)}
                        className="mt-2 text-sm text-purple-600 dark:text-purple-400 hover:underline"
                      >
                        Ajouter une rétrospective
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Actions du sprint */}
        {canManageSprints && (
          <div className="flex justify-end gap-3 mt-6">
            {sprint.status === 'planning' && (
              <button
                onClick={onStartSprint}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Play className="w-4 h-4" />
                Démarrer le sprint
              </button>
            )}
            
            {sprint.status === 'active' && (
              <button
                onClick={onCompleteSprint}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                <CheckSquare className="w-4 h-4" />
                Terminer le sprint
              </button>
            )}
            
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              Fermer
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SprintDetails;