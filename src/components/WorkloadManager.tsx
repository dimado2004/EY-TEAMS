import React, { useState, useEffect } from 'react';
import { BarChart2, AlertTriangle, Clock, Users, Brain, TrendingUp, Filter, Calendar, Search } from 'lucide-react';
import type { TeamMember, Task } from '../types';
import { teamService } from '../services/teamService';
import { taskService } from '../services/taskService';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

interface WorkloadManagerProps {
  members: TeamMember[];
}

interface WorkloadMetrics {
  totalTasks: number;
  overdueTasks: number;
  upcomingDeadlines: number;
  averageCompletion: number;
  workloadScore: number;
}

const WorkloadManager: React.FC<WorkloadManagerProps> = () => {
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

  const calculateWorkloadMetrics = (member: TeamMember): WorkloadMetrics => {
    const memberTasks = tasks.filter(task => task.assigneeId === member.id);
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

      {/* Détails de la charge de travail */}
      {selectedMember && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Analyse de la charge de travail - {selectedMember.name}
              </h2>
              <p className="text-gray-600 mt-1">
                Vue détaillée de la répartition des tâches et de la performance
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-5 h-5 text-blue-600" />
                <h3 className="font-medium text-gray-900">Tâches en cours</h3>
              </div>
              <div className="space-y-2">
                {tasks
                  .filter(task => 
                    task.assigneeId === selectedMember.id && 
                    task.status === 'in-progress'
                  )
                  .map(task => (
                    <div key={task.id} className="bg-white p-3 rounded shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-gray-900">{task.title}</h4>
                          <p className="text-sm text-gray-600">{task.description}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          task.priority === 'high' ? 'bg-red-100 text-red-800' :
                          task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        Échéance: {task.dueDate.toDate().toLocaleDateString()}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-5 h-5 text-purple-600" />
                <h3 className="font-medium text-gray-900">Capacité cognitive</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Focus</span>
                    <span className="font-medium">85%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="w-[85%] h-2 bg-purple-500 rounded-full" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Complexité</span>
                    <span className="font-medium">70%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="w-[70%] h-2 bg-purple-500 rounded-full" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Multitâche</span>
                    <span className="font-medium">60%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="w-[60%] h-2 bg-purple-500 rounded-full" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <h3 className="font-medium text-gray-900">Tendances</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Taux de complétion</span>
                  <span className="text-sm font-medium text-green-600">+12%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Efficacité</span>
                  <span className="text-sm font-medium text-green-600">+8%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Qualité</span>
                  <span className="text-sm font-medium text-green-600">+15%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recommandations */}
          <div className="mt-6 p-4 border border-yellow-200 bg-yellow-50 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-900">Recommandations</h4>
                <ul className="mt-2 space-y-1 text-sm text-gray-600">
                  <li>• Envisager de redistribuer 2 tâches pour optimiser la charge</li>
                  <li>• Planifier une pause après la complétion du projet actuel</li>
                  <li>• Prévoir une session de mentorat pour partager l'expertise</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkloadManager;