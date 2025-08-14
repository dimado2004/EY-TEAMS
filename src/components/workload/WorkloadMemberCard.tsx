import React from 'react';
import type { TeamMember } from '../../types/team';
import type { WorkloadMetrics } from '../../types/workload';

interface WorkloadMemberCardProps {
  member: TeamMember;
  metrics: WorkloadMetrics;
  isSelected: boolean;
  onSelect: () => void;
}

const WorkloadMemberCard: React.FC<WorkloadMemberCardProps> = ({
  member,
  metrics,
  isSelected,
  onSelect
}) => {
  const getWorkloadStatus = (score: number) => {
    if (score >= 90) return { color: 'text-red-700 dark:text-red-300', label: 'Critique' };
    if (score >= 80) return { color: 'text-red-500 dark:text-red-400', label: 'Surchargé' };
    if (score >= 70) return { color: 'text-orange-500 dark:text-orange-400', label: 'Très chargé' };
    if (score >= 60) return { color: 'text-yellow-500 dark:text-yellow-400', label: 'Chargé' };
    if (score >= 40) return { color: 'text-green-500 dark:text-green-400', label: 'Optimal' };
    if (score >= 20) return { color: 'text-blue-500 dark:text-blue-400', label: 'Sous-utilisé' };
    return { color: 'text-gray-500 dark:text-gray-400', label: 'Très sous-utilisé' };
  };

  const workloadStatus = getWorkloadStatus(metrics.workloadScore);

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md cursor-pointer transition-all ${
        isSelected ? 'ring-2 ring-blue-500 dark:ring-blue-400' : ''
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <img
            src={member.avatar}
            alt={member.name}
            className="w-10 h-10 rounded-full"
          />
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white">{member.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{member.role}</p>
          </div>
        </div>
        <div className={`text-sm font-medium ${workloadStatus.color}`}>
          {workloadStatus.label}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">Charge de travail</span>
          <span className="font-medium text-gray-900 dark:text-white">{metrics.workloadScore.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              metrics.workloadScore >= 90 ? 'bg-red-700' :
              metrics.workloadScore >= 80 ? 'bg-red-500' :
              metrics.workloadScore >= 70 ? 'bg-orange-500' :
              metrics.workloadScore >= 60 ? 'bg-yellow-500' :
              metrics.workloadScore >= 40 ? 'bg-green-500' :
              metrics.workloadScore >= 20 ? 'bg-blue-500' :
              'bg-gray-400'
            }`}
            style={{ width: `${metrics.workloadScore}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
            <div className="text-sm font-medium text-gray-900 dark:text-white">{metrics.totalTasks}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Total</div>
          </div>
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
            <div className="text-sm font-medium text-gray-900 dark:text-white">{metrics.currentTasks.length}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">En cours</div>
          </div>
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
            <div className="text-sm font-medium text-gray-900 dark:text-white">{metrics.completedTasks}</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Terminées</div>
          </div>
        </div>

        {/* Compétences principales */}
        <div className="flex flex-wrap gap-2 mt-2">
          {metrics.skillsUsage
            .sort((a, b) => b.usage - a.usage)
            .slice(0, 3)
            .map(({ skill, usage }) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 rounded-full text-xs"
                title={`Utilisation: ${usage.toFixed(1)}%`}
              >
                {skill}
              </span>
            ))}
        </div>
      </div>
    </div>
  );
};

export default WorkloadMemberCard;