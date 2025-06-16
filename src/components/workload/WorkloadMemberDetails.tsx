import React from 'react';
import { X, Clock, Brain, Package, Award, Star, AlertTriangle, ChevronRight } from 'lucide-react';
import type { TeamMember } from '../../types/team';
import type { WorkloadMetrics } from '../../types/workload';

interface WorkloadMemberDetailsProps {
  member: TeamMember;
  metrics: WorkloadMetrics;
  onClose: () => void;
}

const WorkloadMemberDetails: React.FC<WorkloadMemberDetailsProps> = ({
  member,
  metrics,
  onClose
}) => {
  const getWorkloadStatus = (score: number) => {
    if (score >= 80) return { color: 'text-red-500 dark:text-red-400', label: 'Surchargé', info: 'Charge de travail excessive, risque de burnout' };
    if (score >= 60) return { color: 'text-yellow-500 dark:text-yellow-400', label: 'Chargé', info: 'Charge de travail élevée mais gérable' };
    return { color: 'text-green-500 dark:text-green-400', label: 'Optimal', info: 'Charge de travail équilibrée' };
  };

  const workloadStatus = getWorkloadStatus(metrics.workloadScore);

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <img
              src={member.avatar}
              alt={member.name}
              className="w-12 h-12 rounded-full"
            />
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {member.name}
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                {member.role} • Niveau {member.level}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Métriques détaillées */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">Charge actuelle</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{metrics.workloadScore.toFixed(1)}%</div>
              <div className={`text-sm font-medium ${workloadStatus.color}`}>
                {workloadStatus.label}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">Tâches totales</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{metrics.totalTasks}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {metrics.overdueTasks} en retard
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">Capacité effective</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{metrics.effectiveCapacity.toFixed(1)}h</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Base: {metrics.baseCapacity}h/semaine
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">Points XP</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{metrics.xpEarned}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {metrics.completedTasks} tâches complétées
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Tâches en cours */}
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="font-medium text-gray-900 dark:text-white">Tâches en cours</h3>
              </div>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {metrics.currentTasks.length > 0 ? (
                  metrics.currentTasks.map(task => (
                    <div key={task.id} className="bg-white dark:bg-gray-800 p-3 rounded shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">{task.title}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{task.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                            <span>{task.estimatedHours}h estimées</span>
                            <span>{task.progress}% complété</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            task.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                            'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                          }`}>
                            {task.priority}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(task.dueDate.toDate()).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {task.progress > 0 && (
                        <div className="mt-2">
                          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full bg-blue-600 dark:bg-blue-500"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Aucune tâche en cours</p>
                    <p className="text-xs mt-1">Toutes les tâches sont terminées ou en attente</p>
                  </div>
                )}
              </div>
            </div>

            {/* Capacité et performance */}
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h3 className="font-medium text-gray-900 dark:text-white">Capacité et performance</h3>
              </div>
              <div className="space-y-4">
                {/* Efficacité */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Efficacité</span>
                    <span className="font-medium text-gray-900 dark:text-white">{metrics.efficiency.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div 
                      className="h-2 bg-purple-500 rounded-full" 
                      style={{ width: `${metrics.efficiency}%` }}
                    />
                  </div>
                </div>

                {/* Taux de complétion */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Taux de complétion</span>
                    <span className="font-medium text-gray-900 dark:text-white">{metrics.averageCompletion.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div 
                      className="h-2 bg-purple-500 rounded-full" 
                      style={{ width: `${metrics.averageCompletion}%` }}
                    />
                  </div>
                </div>

                {/* Productivité */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Productivité</span>
                    <span className="font-medium text-gray-900 dark:text-white">{metrics.productivity.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div 
                      className="h-2 bg-purple-500 rounded-full" 
                      style={{ width: `${metrics.productivity}%` }}
                    />
                  </div>
                </div>

                {/* Utilisation des compétences */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Utilisation des compétences</h4>
                  <div className="space-y-2">
                    {metrics.skillsUsage.map(({ skill, usage }) => (
                      <div key={skill}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-600 dark:text-gray-400">{skill}</span>
                          <span className="font-medium text-gray-900 dark:text-white">{usage.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                          <div
                            className="h-1.5 bg-purple-500 rounded-full"
                            style={{ width: `${usage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Projets et récompenses */}
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="font-medium text-gray-900 dark:text-white">Projets et récompenses</h3>
              </div>
              <div className="space-y-4">
                {/* Projets impl iqués */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Projets actifs</h4>
                  <div className="space-y-2">
                    {metrics.involvedProjects.map(project => (
                      <div key={project.id} className="flex items-center justify-between bg-white dark:bg-gray-800 p-2 rounded">
                        <span className="text-sm text-gray-900 dark:text-white">{project.name}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          project.status === 'in_development' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
                          project.status === 'testing' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                          'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                        }`}>
                          {project.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Badges et récompenses */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Badges récents</h4>
                  <div className="flex flex-wrap gap-2">
                    {member.badges.slice(0, 3).map((badge, index) => (
                      <div key={index} className="flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 rounded-full text-xs">
                        <Award className="w-3 h-3" />
                        <span>{badge}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Points XP et niveau */}
                <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-3 rounded">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">Niveau {member.level}</span>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {member.points} XP
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recommandations */}
          {metrics.recommendations.length > 0 && (
            <div className="mt-6 p-4 border border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Recommandations</h4>
                  <ul className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-300">
                    {metrics.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <ChevronRight className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkloadMemberDetails;