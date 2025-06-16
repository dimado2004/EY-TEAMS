import React from 'react';
import { ClipboardList, Plus, ListChecks, Clock, CheckCircle, KanbanSquare, List } from 'lucide-react';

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
    <div className="bg-gradient-to-br from-eyone-blue via-eyone-blue/90 to-indigo-600 rounded-xl shadow-xl overflow-hidden">
      <div className="p-4 sm:p-6 md:p-8">
        {/* En-tête principal */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-inner">
              <ClipboardList className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">Tâches</h2>
              <p className="text-blue-100 text-sm sm:text-base">Gérez les tâches et suivez leur progression</p>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex flex-wrap items-center gap-3 mt-4 sm:mt-0 sm:ml-auto">
            <div className="flex items-center bg-white/10 backdrop-blur-sm rounded-lg p-1">
              <button
                onClick={() => onViewModeChange('list')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm ${
                  viewMode === 'list'
                    ? 'bg-white text-eyone-blue'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                <List className="w-4 h-4" />
                <span className="hidden sm:inline">Liste</span>
              </button>
              <button
                onClick={() => onViewModeChange('kanban')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors text-sm ${
                  viewMode === 'kanban'
                    ? 'bg-white text-eyone-blue'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                <KanbanSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Kanban</span>
              </button>
            </div>
            {!isViewer && (
              <button
                onClick={onAddTask}
                className="flex items-center gap-2 bg-white text-eyone-blue px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-300 text-sm sm:text-base shadow-lg"
              >
                <Plus className="w-4 h-4" />
                <span className="sm:inline">Ajouter</span>
              </button>
            )}
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Total des tâches */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 transition-all duration-300 hover:bg-white/20">
            <div className="flex items-center gap-3 mb-2 text-blue-100">
              <ClipboardList className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium text-sm sm:text-base">Total</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{totalTasks}</div>
          </div>

          {/* En cours */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 transition-all duration-300 hover:bg-white/20">
            <div className="flex items-center gap-3 mb-2 text-blue-100">
              <ListChecks className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium text-sm sm:text-base">En cours</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{inProgressTasks}</div>
          </div>

          {/* En retard */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 transition-all duration-300 hover:bg-white/20">
            <div className="flex items-center gap-3 mb-2 text-blue-100">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium text-sm sm:text-base">En retard</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{overdueTasks}</div>
          </div>

          {/* Terminées */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 transition-all duration-300 hover:bg-white/20">
            <div className="flex items-center gap-3 mb-2 text-blue-100">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium text-sm sm:text-base">Terminées</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{completedTasks}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskHeader;