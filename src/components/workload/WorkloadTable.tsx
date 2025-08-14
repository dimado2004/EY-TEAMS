import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Users, 
  Clock, 
  Target, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Calendar,
  Star
} from 'lucide-react';
import type { TeamMember } from '../../types/team';
import type { WorkloadMetrics } from '../../types/workload';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';
import { calculateWorkloadMetrics } from './utils';

interface WorkloadTableProps {
  members: TeamMember[];
  tasks: Task[];
  products: Product[];
  timeframe: 'week' | 'month' | 'quarter';
  onSelectMember: (member: TeamMember) => void;
}

interface SortConfig {
  key: keyof WorkloadMetrics | 'name' | 'role';
  direction: 'asc' | 'desc';
}

const WorkloadTable: React.FC<WorkloadTableProps> = ({
  members,
  tasks,
  products,
  timeframe,
  onSelectMember
}) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'workloadScore', direction: 'desc' });
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleSort = (key: SortConfig['key']) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const toggleRowExpansion = (memberId: string) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(memberId)) {
        newSet.delete(memberId);
      } else {
        newSet.add(memberId);
      }
      return newSet;
    });
  };

  const getWorkloadStatus = (score: number) => {
    if (score >= 90) return { 
      color: 'text-red-700 dark:text-red-300', 
      bg: 'bg-red-50 dark:bg-red-900/30',
      border: 'border-red-200 dark:border-red-800',
      label: 'Critique',
      icon: AlertTriangle,
      description: 'Charge excessive, risque de burnout'
    };
    if (score >= 80) return { 
      color: 'text-red-600 dark:text-red-400', 
      bg: 'bg-red-50 dark:bg-red-900/30',
      border: 'border-red-200 dark:border-red-800',
      label: 'Surchargé',
      icon: AlertTriangle,
      description: 'Charge élevée, nécessite attention'
    };
    if (score >= 70) return { 
      color: 'text-orange-600 dark:text-orange-400', 
      bg: 'bg-orange-50 dark:bg-orange-900/30',
      border: 'border-orange-200 dark:border-orange-800',
      label: 'Très chargé',
      icon: Clock,
      description: 'Charge importante mais gérable'
    };
    if (score >= 60) return { 
      color: 'text-yellow-600 dark:text-yellow-400', 
      bg: 'bg-yellow-50 dark:bg-yellow-900/30',
      border: 'border-yellow-200 dark:border-yellow-800',
      label: 'Chargé',
      icon: Clock,
      description: 'Charge équilibrée'
    };
    if (score >= 40) return { 
      color: 'text-green-600 dark:text-green-400', 
      bg: 'bg-green-50 dark:bg-green-900/30',
      border: 'border-green-200 dark:border-green-800',
      label: 'Optimal',
      icon: CheckCircle,
      description: 'Charge idéale'
    };
    if (score >= 20) return { 
      color: 'text-blue-600 dark:text-blue-400', 
      bg: 'bg-blue-50 dark:bg-blue-900/30',
      border: 'border-blue-200 dark:border-blue-800',
      label: 'Sous-utilisé',
      icon: Clock,
      description: 'Capacité disponible'
    };
    return { 
      color: 'text-gray-600 dark:text-gray-400', 
      bg: 'bg-gray-50 dark:bg-gray-700',
      border: 'border-gray-200 dark:border-gray-600',
      label: 'Très sous-utilisé',
      icon: Clock,
      description: 'Capacité largement disponible'
    };
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30';
      case 'medium': return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/30';
      case 'low': return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30';
      default: return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'done': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in-progress': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'todo': return <Target className="w-4 h-4 text-gray-500" />;
      default: return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const formatTimeframe = (timeframe: string) => {
    switch (timeframe) {
      case 'week': return 'Cette semaine';
      case 'month': return 'Ce mois';
      case 'quarter': return 'Ce trimestre';
      default: return timeframe;
    }
  };

  // Calculer les métriques pour chaque membre
  const membersWithMetrics = members.map(member => {
    const metrics = calculateWorkloadMetrics(member, tasks, products, timeframe);
    return { member, metrics };
  });

  // Trier les membres
  const sortedMembers = [...membersWithMetrics].sort((a, b) => {
    const aValue = sortConfig.key === 'name' ? a.member.name : 
                  sortConfig.key === 'role' ? a.member.role : 
                  a.metrics[sortConfig.key as keyof WorkloadMetrics];
    const bValue = sortConfig.key === 'name' ? b.member.name : 
                  sortConfig.key === 'role' ? b.member.role : 
                  b.metrics[sortConfig.key as keyof WorkloadMetrics];

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortConfig.direction === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  const SortIcon = ({ columnKey }: { columnKey: SortConfig['key'] }) => {
    if (sortConfig.key !== columnKey) {
      return <ChevronDown className="w-4 h-4 text-gray-400" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ChevronUp className="w-4 h-4 text-blue-500" />
      : <ChevronDown className="w-4 h-4 text-blue-500" />;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-4 py-3 text-left">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Membre</span>
                </div>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => toggleSort('workloadScore')}
                  className="flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Charge</span>
                  <SortIcon columnKey="workloadScore" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => toggleSort('totalTasks')}
                  className="flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Tâches</span>
                  <SortIcon columnKey="totalTasks" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => toggleSort('efficiency')}
                  className="flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Efficacité</span>
                  <SortIcon columnKey="efficiency" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Projets</span>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Compétences</span>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {sortedMembers.map(({ member, metrics }) => {
              const workloadStatus = getWorkloadStatus(metrics.workloadScore);
              const StatusIcon = workloadStatus.icon;

              return (
                <React.Fragment key={member.id}>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    {/* Colonne Membre */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-10 h-10 rounded-full"
                        />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">{member.name}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">{member.role}</div>
                        </div>
                      </div>
                    </td>

                    {/* Colonne Charge */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <StatusIcon className="w-4 h-4" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span 
                              className={`text-sm font-medium ${workloadStatus.color} cursor-help`}
                              title={workloadStatus.description}
                            >
                              {workloadStatus.label}
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {metrics.workloadScore.toFixed(1)}%
                            </span>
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
                        </div>
                      </div>
                    </td>

                    {/* Colonne Tâches */}
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Total</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {metrics.totalTasks}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">En cours</span>
                          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                            {metrics.currentTasks.length}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Terminées</span>
                          <span className="text-sm font-medium text-green-600 dark:text-green-400">
                            {metrics.completedTasks}
                          </span>
                        </div>
                        {metrics.overdueTasks > 0 && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">En retard</span>
                            <span className="text-sm font-medium text-red-600 dark:text-red-400">
                              {metrics.overdueTasks}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Colonne Efficacité */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-gray-400" />
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {metrics.efficiency.toFixed(1)}%
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            Taux de completion
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Colonne Projets */}
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {metrics.involvedProjects.slice(0, 3).map(project => (
                          <span
                            key={project.id}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded-full text-xs"
                          >
                            <Users className="w-3 h-3" />
                            {project.name}
                          </span>
                        ))}
                        {metrics.involvedProjects.length > 3 && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            +{metrics.involvedProjects.length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Colonne Compétences */}
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {metrics.skillsUsage
                          .sort((a, b) => b.usage - a.usage)
                          .slice(0, 3)
                          .map(({ skill, usage }) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-xs"
                              title={`Utilisation: ${usage.toFixed(1)}%`}
                            >
                              <Star className="w-3 h-3" />
                              {skill}
                            </span>
                          ))}
                      </div>
                    </td>

                    {/* Colonne Actions */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onSelectMember(member)}
                          className="p-2 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                          title="Voir les détails"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => toggleRowExpansion(member.id)}
                          className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                          title="Voir les tâches"
                        >
                          {expandedRows.has(member.id) ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Ligne détaillée */}
                  {expandedRows.has(member.id) && (
                    <tr>
                      <td colSpan={7} className="px-4 py-4 bg-gray-50 dark:bg-gray-700/30">
                        <div className="space-y-4">
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            Tâches en cours - {formatTimeframe(timeframe)}
                          </h4>
                          
                          {metrics.currentTasks.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                              {metrics.currentTasks.map(task => (
                                <div
                                  key={task.id}
                                  className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                                >
                                  <div className="flex items-start justify-between mb-2">
                                    <h5 className="font-medium text-gray-900 dark:text-white text-sm">
                                      {task.title}
                                    </h5>
                                    {getStatusIcon(task.status)}
                                  </div>
                                  
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor(task.priority)}`}>
                                        {task.priority}
                                      </span>
                                      {task.dueDate && (
                                        <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                                          <Calendar className="w-3 h-3" />
                                          {task.dueDate.toDate ? 
                                            task.dueDate.toDate().toLocaleDateString() : 
                                            new Date(task.dueDate).toLocaleDateString()
                                          }
                                        </div>
                                      )}
                                    </div>
                                    
                                    {task.description && (
                                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                                        {task.description}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                              Aucune tâche en cours pour {formatTimeframe(timeframe)}
                            </p>
                          )}

                          {metrics.recommendations.length > 0 && (
                            <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                              <h5 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                                Recommandations
                              </h5>
                              <ul className="space-y-1">
                                {metrics.recommendations.map((rec, index) => (
                                  <li key={index} className="text-sm text-yellow-700 dark:text-yellow-300">
                                    • {rec}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {sortedMembers.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Aucun membre d'équipe trouvé</p>
        </div>
      )}
    </div>
  );
};

export default WorkloadTable;
