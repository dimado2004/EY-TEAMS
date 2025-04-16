import React from 'react';
import { Plus, CheckSquare, List, Columns } from 'lucide-react';

interface TaskHeaderProps {
  totalTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completedTasks: number;
  isViewer: boolean;
  onAddTask: () => void;
  viewMode: 'list' | 'kanban';
  onViewModeChange: (mode: 'list' | 'kanban') => void;
}

const TaskHeader: React.FC<TaskHeaderProps> = ({
  totalTasks,
  inProgressTasks,
  overdueTasks,
  completedTasks,
  isViewer,
  onAddTask,
  viewMode,
  onViewModeChange
}) => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <CheckSquare className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Tâches</h2>
            <p className="text-blue-100 dark:text-blue-200">Gérez et suivez vos tâches</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-1 bg-white/10 rounded-lg p-1">
            <button
              onClick={() => onViewModeChange('kanban')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white text-blue-600'
                  : 'text-white hover:bg-white/10'
              }`}
              title="Vue Kanban"
            >
              <Columns className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-blue-600'
                  : 'text-white hover:bg-white/10'
              }`}
              title="Vue Liste"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          {!isViewer && (
            <button
              onClick={onAddTask}
              className="flex items-center gap-2 bg-white text-blue-600 dark:bg-white/90 dark:text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-white/80 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Nouvelle tâche
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Total</div>
          <div className="text-3xl font-bold">{totalTasks}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">En cours</div>
          <div className="text-3xl font-bold">{inProgressTasks}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">En retard</div>
          <div className="text-3xl font-bold">{overdueTasks}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Terminées</div>
          <div className="text-3xl font-bold">{completedTasks}</div>
        </div>
      </div>
    </div>
  );
};

export default TaskHeader;