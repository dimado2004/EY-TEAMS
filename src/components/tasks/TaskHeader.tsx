import React, { useState } from 'react';
import { Plus, CheckSquare, List, Columns, Info } from 'lucide-react';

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
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);

  return (
    <div className="bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 dark:from-blue-900 dark:via-blue-800 dark:to-indigo-900 rounded-xl shadow-xl overflow-hidden">
      <div className="p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-inner">
            <CheckSquare className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Tâches</h2>
            <p className="text-blue-100 text-sm sm:text-base">Gérez et suivez vos tâches</p>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <div className="flex gap-1 bg-white/10 backdrop-blur-sm rounded-lg p-1">
              <button
                onClick={() => onViewModeChange('kanban')}
                className={`p-2 rounded-lg transition-all duration-300 hover:scale-105 ${
                  viewMode === 'kanban'
                    ? 'bg-white text-blue-600 shadow-lg'
                    : 'text-white hover:bg-white/10'
                }`}
                title="Vue Kanban"
              >
                <Columns className="w-4 h-4" />
              </button>
              <button
                onClick={() => onViewModeChange('list')}
                className={`p-2 rounded-lg transition-all duration-300 hover:scale-105 ${
                  viewMode === 'list'
                    ? 'bg-white text-blue-600 shadow-lg'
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
                className="flex items-center gap-2 bg-white text-blue-600 dark:bg-white/90 dark:text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-white/80 transition-all duration-300 hover:scale-105 shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Nouvelle tâche
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <CheckSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-medium">Total</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'total' ? null : 'total')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold text-white tracking-tight">{totalTasks}</div>
            {showInfoTooltip === 'total' && (
              <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Nombre total de tâches dans le système
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <CheckSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-medium">En cours</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'progress' ? null : 'progress')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold text-white tracking-tight">{inProgressTasks}</div>
            {showInfoTooltip === 'progress' && (
              <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Tâches actuellement en cours de développement
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <CheckSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-medium">En retard</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'overdue' ? null : 'overdue')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold text-white tracking-tight">{overdueTasks}</div>
            {showInfoTooltip === 'overdue' && (
              <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Tâches ayant dépassé leur date d'échéance
              </div>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
            <div className="flex items-center gap-3 mb-3 text-blue-100">
              <CheckSquare className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="font-medium">Terminées</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'completed' ? null : 'completed')}
                className="ml-auto hover:text-white transition-colors"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold text-white tracking-tight">{completedTasks}</div>
            {showInfoTooltip === 'completed' && (
              <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-blue-100 animate-fadeIn">
                Tâches terminées et validées
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskHeader;