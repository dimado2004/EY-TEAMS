import React, { useState, useEffect } from 'react';
import { BarChart2, AlertTriangle, Clock, Users, Brain, TrendingUp, Filter, Calendar, Search, X } from 'lucide-react';
import type { TeamMember, Task } from '../types';
import { teamService } from '../services/teamService';
import { taskService } from '../services/taskService';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

const WorkloadManager: React.FC = () => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'quarter'>('week');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    workloadRange: [0, 100],
    taskStatus: 'all' as 'all' | 'todo' | 'in-progress' | 'done',
    priority: 'all' as 'all' | 'low' | 'medium' | 'high',
    dateRange: {
      start: '',
      end: ''
    }
  });

  // Fonction pour obtenir les dates de début et fin selon le timeframe
  const getDateRange = (selectedTimeframe: 'week' | 'month' | 'quarter') => {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);

    // Réinitialiser l'heure à minuit
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    // Définir le début de la semaine/mois/trimestre
    switch (selectedTimeframe) {
      case 'week':
        // Début de la semaine (Lundi)
        start.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
        // Fin de la semaine (Dimanche)
        end.setDate(start.getDate() + 6);
        break;
      case 'month':
        // Début du mois
        start.setDate(1);
        // Fin du mois
        end.setMonth(end.getMonth() + 1, 0);
        break;
      case 'quarter':
        // Début du trimestre
        const quarter = Math.floor(now.getMonth() / 3);
        start.setMonth(quarter * 3, 1);
        // Fin du trimestre
        end.setMonth(quarter * 3 + 3, 0);
        break;
    }

    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0]
    };
  };

  // Mettre à jour les dates quand le timeframe change
  useEffect(() => {
    const newDateRange = getDateRange(timeframe);
    setFilters(prev => ({
      ...prev,
      dateRange: newDateRange
    }));
  }, [timeframe]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [membersData, tasksData] = await Promise.all([
        teamService.getAllMembers(),
        taskService.getAllTasks()
      ]);
      setMembers(membersData);
      setTasks(tasksData);
      setError(null);

      // Initialiser la plage de dates
      const initialDateRange = getDateRange(timeframe);
      setFilters(prev => ({
        ...prev,
        dateRange: initialDateRange
      }));
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const calculateWorkloadMetrics = (member: TeamMember) => {
    const memberTasks = tasks.filter(task => task.assignees.some(a => a.id === member.id));
    const now = new Date();
    
    // Filtrer les tâches selon les critères
    const filteredTasks = memberTasks.filter(task => {
      const taskDate = task.dueDate.toDate();
      const startDate = new Date(filters.dateRange.start);
      const endDate = new Date(filters.dateRange.end);
      
      const matchesStatus = filters.taskStatus === 'all' || task.status === filters.taskStatus;
      const matchesPriority = filters.priority === 'all' || task.priority === filters.priority;
      const matchesDateRange = taskDate >= startDate && taskDate <= endDate;
      
      return matchesStatus && matchesPriority && matchesDateRange;
    });
    
    return {
      totalTasks: filteredTasks.length,
      overdueTasks: filteredTasks.filter(task => new Date(task.dueDate.toDate()) < now).length,
      upcomingDeadlines: filteredTasks.filter(task => {
        const dueDate = new Date(task.dueDate.toDate());
        const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        return dueDate > now && dueDate <= weekFromNow;
      }).length,
      averageCompletion: filteredTasks.filter(task => task.status === 'done').length / filteredTasks.length * 100 || 0,
      workloadScore: Math.min(100, (filteredTasks.length * 25))
    };
  };

  const getWorkloadStatus = (score: number) => {
    if (score >= 80) return { color: 'text-red-500', label: 'Surchargé' };
    if (score >= 60) return { color: 'text-yellow-500', label: 'Chargé' };
    return { color: 'text-green-500', label: 'Optimal' };
  };

  const filteredMembers = members.filter(member => {
    if (!searchQuery) return true;
    return member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           member.role.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (loading) {
    return <LoadingState message="Chargement des données..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête avec filtres */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Gestion de la charge de travail</h2>
          <div className="flex gap-4">
            {(['week', 'month', 'quarter'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setTimeframe(period)}
                className={`px-3 py-1 rounded-lg text-sm ${
                  timeframe === period
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {period === 'week' ? 'Semaine' :
                 period === 'month' ? 'Mois' : 'Trimestre'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Barre de recherche */}
          <div className="col-span-full">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un membre..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Filtres */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Statut des tâches</label>
            <select
              value={filters.taskStatus}
              onChange={(e) => setFilters({ ...filters, taskStatus: e.target.value as any })}
              className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Tous les statuts</option>
              <option value="todo">À faire</option>
              <option value="in-progress">En cours</option>
              <option value="done">Terminé</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priorité</label>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value as any })}
              className="w-full rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">Toutes les priorités</option>
              <option value="low">Basse</option>
              <option value="medium">Moyenne</option>
              <option value="high">Haute</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Période</label>
            <div className="text-sm text-gray-600">
              Du {new Date(filters.dateRange.start).toLocaleDateString()} au {new Date(filters.dateRange.end).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>

      {/* Vue d'ensemble de la charge de travail */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMembers.map((member) => {
          const metrics = calculateWorkloadMetrics(member);
          const workloadStatus = getWorkloadStatus(metrics.workloadScore);
          
          return (
            <div
              key={member.id}
              className={`bg-white rounded-lg p-6 shadow-md cursor-pointer transition-all ${
                selectedMember?.id === member.id ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => setSelectedMember(member)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <h3 className="font-medium text-gray-900">{member.name}</h3>
                    <p className="text-sm text-gray-600">{member.role}</p>
                  </div>
                </div>
                <div className={`text-sm font-medium ${workloadStatus.color}`}>
                  {workloadStatus.label}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Charge de travail</span>
                  <span className="font-medium">{metrics.workloadScore}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      metrics.workloadScore >= 80 ? 'bg-red-500' :
                      metrics.workloadScore >= 60 ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${metrics.workloadScore}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4">
                  <div className="text-center p-2 bg-gray-50 rounded">
                    <div className="text-sm font-medium">{metrics.totalTasks}</div>
                    <div className="text-xs text-gray-600">Tâches</div>
                  </div>
                  <div className="text-center p-2 bg-gray-50 rounded">
                    <div className="text-sm font-medium">{metrics.upcomingDeadlines}</div>
                    <div className="text-xs text-gray-600">Deadlines</div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modale d'analyse de la charge de travail */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <img
                  src={selectedMember.avatar}
                  alt={selectedMember.name}
                  className="w-12 h-12 rounded-full"
                />
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {selectedMember.name}
                  </h2>
                  <p className="text-gray-600">
                    {selectedMember.role} • Niveau {selectedMember.level}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedMember(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {/* Métriques globales */}
              {(() => {
                const metrics = calculateWorkloadMetrics(selectedMember);
                const workloadStatus = getWorkloadStatus(metrics.workloadScore);
                
                return (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600">Charge actuelle</div>
                      <div className="text-2xl font-bold mt-1">{metrics.workloadScore}%</div>
                      <div className={`text-sm font-medium ${workloadStatus.color}`}>
                        {workloadStatus.label}
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600">Tâches totales</div>
                      <div className="text-2xl font-bold mt-1">{metrics.totalTasks}</div>
                      <div className="text-sm text-gray-500">
                        {metrics.overdueTasks} en retard
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600">Taux de complétion</div>
                      <div className="text-2xl font-bold mt-1">
                        {metrics.averageCompletion.toFixed(0)}%
                      </div>
                      <div className="text-sm text-green-600">
                        +{(metrics.averageCompletion - 75).toFixed(0)}% vs moyenne
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm text-gray-600">Points XP</div>
                      <div className="text-2xl font-bold mt-1">{selectedMember.points}</div>
                      <div className="text-sm text-gray-500">
                        {tasks
                          .filter(t => t.assignees.some(a => a.id === selectedMember.id))
                          .reduce((acc, t) => acc + t.xpReward, 0)} à gagner
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Tâches en cours */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <h3 className="font-medium text-gray-900">Tâches en cours</h3>
                  </div>
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {tasks
                      .filter(task => 
                        task.assignees.some(a => a.id === selectedMember.id) && 
                        task.status === 'in-progress'
                      )
                      .map(task => (
                        <div key={task.id} className="bg-white p-3 rounded shadow-sm">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium text-gray-900">{task.title}</h4>
                              <p className="text-sm text-gray-600 line-clamp-2">{task.description}</p>
                              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                <span>
                                  {task.estimatedHours}h estimées
                                </span>
                                <span>
                                  {task.progress}% complété
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                task.priority === 'high' ? 'bg-red-100 text-red-800' :
                                task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {task.priority}
                              </span>
                              <span className="text-xs text-gray-500">
                                {new Date(task.dueDate.toDate()).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          {task.progress > 0 && (
                            <div className="mt-2">
                              <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div
                                  className="h-1.5 rounded-full bg-blue-600"
                                  style={{ width: `${task.progress}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>

                {/* Capacité et performance */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-5 h-5 text-purple-600" />
                    <h3 className="font-medium text-gray-900">Capacité et performance</h3>
                  </div>
                  <div className="space-y-4">
                    {/* Taux de complétion */}
                    {(() => {
                      const completedTasks = tasks.filter(t => 
                        t.assignees.some(a => a.id === selectedMember.id) && 
                        t.status === 'done'
                      ).length;
                      const totalTasks = tasks.filter(t => 
                        t.assignees.some(a => a.id === selectedMember.id)
                      ).length;
                      const completionRate = totalTasks ? (completedTasks / totalTasks) * 100 : 0;
                      
                      return (
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">Taux de complétion</span>
                            <span className="font-medium">{completionRate.toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="h-2 bg-purple-500 rounded-full" 
                              style={{ width: `${completionRate}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}

                    {/* Respect des délais */}
                    {(() => {
                      const onTimeTasks = tasks.filter(t => 
                        t.assignees.some(a => a.id === selectedMember.id) && 
                        t.status === 'done' &&
                        new Date(t.dueDate.toDate()) >= new Date()
                      ).length;
                      const completedTasks = tasks.filter(t => 
                        t.assignees.some(a => a.id === selectedMember.id) && 
                        t.status === 'done'
                      ).length;
                      const onTimeRate = completedTasks ? (onTimeTasks / completedTasks) * 100 : 0;
                      
                      return (
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">Respect des délais</span>
                            <span className="font-medium">{onTimeRate.toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="h-2 bg-purple-500 rounded-full" 
                              style={{ width: `${onTimeRate}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}

                    {/* Complexité moyenne */}
                    {(() => {
                      const highPriorityTasks = tasks.filter(t => 
                        t.assignees.some(a => a.id === selectedMember.id) && 
                        t.priority === 'high'
                      ).length;
                      const totalTasks = tasks.filter(t => 
                        t.assignees.some(a => a.id === selectedMember.id)
                      ).length;
                      const complexityRate = totalTasks ? (highPriorityTasks / totalTasks) * 100 : 0;
                      
                      return (
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">Complexité moyenne</span>
                            <span className="font-medium">{complexityRate.toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="h-2 bg-purple-500 rounded-full" 
                              style={{ width: `${complexityRate}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Compétences */}
                  <div className="mt-6">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Compétences</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedMember.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Tendances et prévisions */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <h3 className="font-medium text-gray-900">Tendances et prévisions</h3>
                  </div>
                  <div className="space-y-4">
                    {/* Tâches à venir */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Tâches à venir</h4>
                      <div className="space-y-2">
                        {tasks
                          .filter(task => 
                            task.assignees.some(a => a.id === selectedMember.id) && 
                            task.status === 'todo'
                          )
                          .slice(0, 3)
                          .map(task => (
                            <div key={task.id} className="flex items-center justify-between text-sm">
                              <span className="text-gray-600">{task.title}</span>
                              <span className="text-gray-500">
                                {new Date(task.startDate.toDate()).toLocaleDateString()}
                              </span>
                            </div>
                          ))
                        }
                      </div>
                    </div>

                    {/* Badges récents */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Badges récents</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedMember.badges.slice(0, 3).map((badge, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommandations */}
              {(() => {
                const metrics = calculateWorkloadMetrics(selectedMember);
                const recommendations = [];

                if (metrics.workloadScore >= 80) {
                  recommendations.push("Redistribuer certaines tâches pour réduire la charge");
                }
                if (metrics.overdueTasks > 0) {
                  recommendations.push(`Revoir les priorités des ${metrics.overdueTasks} tâches en retard`);
                }
                if (metrics.upcomingDeadlines >= 3) {
                  recommendations.push("Planifier une session de planification pour les échéances à venir");
                }
                if (metrics.averageCompletion < 70) {
                  recommendations.push("Identifier les blocages potentiels affectant le taux de complétion");
                }

                return recommendations.length > 0 ? (
                  <div className="mt-6 p-4 border border-yellow-200 bg-yellow-50 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-gray-900">Recommandations</h4>
                        <ul className="mt-2 space-y-1 text-sm text-gray-600">
                          {recommendations.map((rec, index) => (
                            <li key={index}>• {rec}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : null;
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkloadManager;