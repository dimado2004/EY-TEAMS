import React from 'react';
import { Battery, Info } from 'lucide-react';

interface WorkloadHeaderProps {
  timeframe: 'week' | 'month' | 'quarter';
  onTimeframeChange: (timeframe: 'week' | 'month' | 'quarter') => void;
  stats: {
    averageWorkload: number;
    overloadedMembers: number;
    totalTasks: number;
    completionRate: number;
  };
  showInfoTooltip: string | null;
  onShowInfoTooltip: (tooltip: string | null) => void;
}

const WorkloadHeader: React.FC<WorkloadHeaderProps> = ({
  timeframe,
  onTimeframeChange,
  stats,
  showInfoTooltip,
  onShowInfoTooltip
}) => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Battery className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Charge de travail</h2>
            <p className="text-blue-100 dark:text-blue-200">Gestion et optimisation des ressources</p>
          </div>
        </div>
        <div className="flex gap-2">
          {(['week', 'month', 'quarter'] as const).map((period) => (
            <button
              key={period}
              onClick={() => onTimeframeChange(period)}
              className={`px-3 py-1 rounded-lg text-sm ${
                timeframe === period
                  ? 'bg-white text-blue-600 dark:bg-white/90 dark:text-blue-700'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              {period === 'week' ? 'Semaine' :
               period === 'month' ? 'Mois' : 'Trimestre'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Battery className="w-5 h-5" />
            <span>Charge moyenne</span>
            <button
              onClick={() => onShowInfoTooltip(showInfoTooltip === 'workload' ? null : 'workload')}
              className="ml-auto"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
          <div className="text-3xl font-bold">
            {stats.averageWorkload.toFixed(1)}%
          </div>
          {showInfoTooltip === 'workload' && (
            <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
              Moyenne de la charge de travail de l'équipe basée sur les heures estimées
            </div>
          )}
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Battery className="w-5 h-5" />
            <span>Surchargés</span>
            <button
              onClick={() => onShowInfoTooltip(showInfoTooltip === 'overloaded' ? null : 'overloaded')}
              className="ml-auto"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
          <div className="text-3xl font-bold">
            {stats.overloadedMembers}
          </div>
          {showInfoTooltip === 'overloaded' && (
            <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
              Membres avec une charge de travail supérieure à 80%
            </div>
          )}
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Battery className="w-5 h-5" />
            <span>Tâches actives</span>
            <button
              onClick={() => onShowInfoTooltip(showInfoTooltip === 'tasks' ? null : 'tasks')}
              className="ml-auto"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
          <div className="text-3xl font-bold">{stats.totalTasks}</div>
          {showInfoTooltip === 'tasks' && (
            <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
              Nombre total de tâches en cours dans l'équipe
            </div>
          )}
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Battery className="w-5 h-5" />
            <span>Complétion</span>
            <button
              onClick={() => onShowInfoTooltip(showInfoTooltip === 'completion' ? null : 'completion')}
              className="ml-auto"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
          <div className="text-3xl font-bold">
            {stats.completionRate.toFixed(1)}%
          </div>
          {showInfoTooltip === 'completion' && (
            <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
              Taux de complétion des tâches sur la période
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkloadHeader;