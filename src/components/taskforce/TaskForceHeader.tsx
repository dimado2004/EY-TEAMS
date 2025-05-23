import React from 'react';
import { Zap, AlertTriangle, Clock, Columns, List as ListIcon, Plus } from 'lucide-react';

interface TaskForceHeaderProps {
  stats: {
    overdueTasks: number;
    highPriorityTasks: number;
    dueSoonTasks: number;
    totalUrgentTasks: number;
  };
  viewMode: 'list' | 'kanban';
  onViewModeChange: (mode: 'list' | 'kanban') => void;
  onAddUrgentTask?: () => void;
}

const TaskForceHeader: React.FC<TaskForceHeaderProps> = ({
  stats,
  viewMode,
  onViewModeChange,
  onAddUrgentTask
}) => {
  return (
    <div className="bg-gradient-to-r from-red-600 to-orange-500 dark:from-red-800 dark:to-orange-700 rounded-lg p-4 sm:p-6 text-white">
      <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4 sm:mb-6">
        <div className="flex items-center gap-3">
          <Zap className="w-6 h-6 sm:w-8 sm:h-8" />
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">Task Force</h2>
            <p className="text-sm sm:text-base text-red-100 dark:text-red-200">Traitement rapide des tâches urgentes</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* View toggle buttons */}
          <div className="flex items-center gap-2 bg-white/10 dark:bg-white/5 rounded-lg p-1 self-start sm:self-auto">
            <button
              onClick={() => onViewModeChange('kanban')}
              className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white text-red-600 dark:bg-white/90 dark:text-red-700'
                  : 'text-white hover:bg-white/10'
              }`}
              title="Vue Kanban"
            >
              <Columns className="w-4 h-4" />
              <span className="text-xs sm:text-sm">Kanban</span>
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-red-600 dark:bg-white/90 dark:text-red-700'
                  : 'text-white hover:bg-white/10'
              }`}
              title="Vue Liste"
            >
              <ListIcon className="w-4 h-4" />
              <span className="text-xs sm:text-sm">Liste</span>
            </button>
          </div>
          
          {/* New urgent task button */}
          {onAddUrgentTask && (
            <button
              onClick={onAddUrgentTask}
              className="flex items-center gap-2 bg-white text-red-600 dark:bg-white/90 dark:text-red-700 px-3 sm:px-4 py-1 sm:py-2 rounded-lg hover:bg-red-50 dark:hover:bg-white/80 transition-colors ml-2"
            >
              <Plus className="w-4 h-4" />
              <span className="text-xs sm:text-sm">Nouvelle tâche urgente</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-2 sm:p-4">
          <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-xs sm:text-sm">En retard</span>
          </div>
          <div className="text-lg sm:text-3xl font-bold">{stats.overdueTasks}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-2 sm:p-4">
          <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-xs sm:text-sm">Priorité</span>
          </div>
          <div className="text-lg sm:text-3xl font-bold">{stats.highPriorityTasks}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-2 sm:p-4">
          <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-xs sm:text-sm">&lt; 3 jours</span>
          </div>
          <div className="text-lg sm:text-3xl font-bold">{stats.dueSoonTasks}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-2 sm:p-4">
          <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-xs sm:text-sm">Total</span>
          </div>
          <div className="text-lg sm:text-3xl font-bold">{stats.totalUrgentTasks}</div>
        </div>
      </div>
    </div>
  );
};

export default TaskForceHeader;