import React, { useState } from 'react';
import { X, CheckSquare, Save } from 'lucide-react';
import type { Sprint } from '../../../types/sprint';
import type { Task } from '../../../types/task';

interface AddTaskToSprintModalProps {
  sprint: Sprint;
  availableTasks: Task[];
  onClose: () => void;
  onSubmit: (taskId: string, storyPoints: number) => Promise<void>;
}

const AddTaskToSprintModal: React.FC<AddTaskToSprintModalProps> = ({
  sprint,
  availableTasks,
  onClose,
  onSubmit
}) => {
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [storyPoints, setStoryPoints] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filtrer les tâches en fonction de la recherche et du statut
  // Inclure uniquement les tâches avec statut approprié: todo, in-progress, review, testing, approved
  const filteredTasks = availableTasks.filter(task => {
    // Considérer une tâche comme disponible si elle n'est pas en "done", "production", ou "archived"
    const isAvailableStatus = !['done', 'production', 'archived'].includes(task.status);
    
    if (!isAvailableStatus) return false;
    
    if (!searchQuery) return true;
    
    const searchLower = searchQuery.toLowerCase();
    return (
      task.title.toLowerCase().includes(searchLower) ||
      task.description.toLowerCase().includes(searchLower)
    );
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedTaskId) {
      setError('Veuillez sélectionner une tâche');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      await onSubmit(selectedTaskId, storyPoints);
    } catch (err) {
      console.error('Error adding task to sprint:', err);
      setError('Une erreur est survenue lors de l\'ajout de la tâche au sprint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <CheckSquare className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Ajouter une tâche au sprint
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-lg text-sm text-red-800 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Rechercher une tâche
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par titre ou description..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Tâches disponibles ({filteredTasks.length})
            </label>
            <div className="border border-gray-300 dark:border-gray-600 rounded-lg max-h-64 overflow-y-auto">
              {filteredTasks.length === 0 ? (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  {searchQuery 
                    ? "Aucune tâche ne correspond à votre recherche" 
                    : "Aucune tâche disponible"
                  }
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredTasks.map(task => (
                    <div 
                      key={task.id}
                      className={`p-4 flex items-start gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                        selectedTaskId === task.id ? 'bg-purple-50 dark:bg-purple-900/20' : ''
                      }`}
                      onClick={() => setSelectedTaskId(task.id)}
                    >
                      <input
                        type="radio"
                        name="task"
                        id={`task-${task.id}`}
                        value={task.id}
                        checked={selectedTaskId === task.id}
                        onChange={() => setSelectedTaskId(task.id)}
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 dark:border-gray-600"
                      />
                      <div>
                        <label 
                          htmlFor={`task-${task.id}`}
                          className="text-sm font-medium text-gray-900 dark:text-white cursor-pointer"
                        >
                          {task.title}
                        </label>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {task.description.length > 120
                            ? `${task.description.substring(0, 120)}...`
                            : task.description
                          }
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            task.priority === 'high' 
                              ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300' 
                              : task.priority === 'medium'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                              : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                          }`}>
                            {task.priority}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            task.status === 'done' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                              : task.status === 'in-progress'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                          }`}>
                            {task.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {selectedTaskId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Story points
              </label>
              <input
                type="number"
                min="1"
                max="13"
                value={storyPoints}
                onChange={(e) => setStoryPoints(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Valeurs typiques : 1 (très facile), 3 (facile), 5 (moyen), 8 (difficile), 13 (très complexe)
              </p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || !selectedTaskId}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Ajout...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Ajouter au sprint</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTaskToSprintModal;