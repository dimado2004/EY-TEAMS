import React, { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, Users, Award, Target, Brain, Filter, Calendar, Search, X, Star, ArrowUp, ArrowDown, Minus, Clock } from 'lucide-react';
import type { TeamMember } from '../../types/team';
import { teamService } from '../../services/teamService';
import { taskService } from '../../services/taskService';
import LoadingState from '../LoadingState';
import ErrorState from '../ErrorState';

interface PerformanceMetricsProps {
  member: TeamMember;
  timeframe: 'week' | 'month' | 'quarter';
}

const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ member, timeframe }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // États des filtres
  const [filters, setFilters] = useState({
    type: 'all' as 'all' | 'completed' | 'overdue',
    priority: 'all' as 'all' | 'high' | 'medium' | 'low',
    dateRange: {
      start: '',
      end: ''
    },
    search: ''
  });

  useEffect(() => {
    if (member?.id) {
      loadData();
    }
  }, [member?.id, timeframe]);

  const loadData = async () => {
    if (!member?.id) {
      console.error('Member ID is required');
      return;
    }

    try {
      setLoading(true);
      const tasksData = await taskService.getTasksByMultipleAssignees([member.id]);
      setTasks(tasksData);
      setError(null);
    } catch (err) {
      console.error('Error loading tasks:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Calcul des métriques de performance
  const metrics = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.status === 'done').length,
    overdueTasks: tasks.filter(t => {
      const dueDate = new Date(t.dueDate.seconds * 1000);
      return dueDate < new Date() && t.status !== 'done';
    }).length,
    highPriorityTasks: tasks.filter(t => t.priority === 'high').length,
    averageCompletion: tasks.reduce((acc, t) => acc + (t.progress || 0), 0) / tasks.length || 0,
    efficiency: tasks.length > 0 ? (tasks.filter(t => t.status === 'done').length / tasks.length) * 100 : 0
  };

  if (loading) {
    return <LoadingState message="Chargement des métriques de performance..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
        <div className="flex items-center gap-4 mb-6">
          <img
            src={member.avatar}
            alt={member.name}
            className="w-16 h-16 rounded-full border-2 border-white dark:border-gray-800"
          />
          <div>
            <h2 className="text-2xl font-bold">{member.name}</h2>
            <p className="text-blue-100 dark:text-blue-200">{member.role}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5" />
              <span>Niveau</span>
            </div>
            <div className="text-2xl font-bold">{member.level}</div>
          </div>
          
          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5" />
              <span>Points</span>
            </div>
            <div className="text-2xl font-bold">{member.points}</div>
          </div>
          
          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-5 h-5" />
              <span>Badges</span>
            </div>
            <div className="text-2xl font-bold">{member.badges?.length}</div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
              />
            </div>
          </div>

          <select
            value={filters.type}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value as typeof filters.type }))}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">Tous les types</option>
            <option value="completed">Complétées</option>
            <option value="overdue">En retard</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value as typeof filters.priority }))}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">Toutes les priorités</option>
            <option value="high">Haute</option>
            <option value="medium">Moyenne</option>
            <option value="low">Basse</option>
          </select>

          <select
            value={filters.dateRange}
            onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">Toutes les dates</option>
            <option value="today">Aujourd'hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
          </select>

          {(filters.type !== 'all' || filters.priority !== 'all' || 
            filters.dateRange.start || filters.dateRange.end || filters.search) && (
            <button
              onClick={() => setFilters({
                type: 'all',
                priority: 'all',
                dateRange: {
                  start: '',
                  end: ''
                },
                search: ''
              })}
              className="flex items-center gap-1 px-3 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {/* Métriques de Performance */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Métriques de Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries({
            productivity: metrics.averageCompletion,
            quality: 92,
            collaboration: 95,
            innovation: 88
          }).map(([key, value]) => (
            <div key={key} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300 capitalize">
                  {key}
                </span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{value}%</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                <div
                  className={`h-2 rounded-full ${
                    key === 'productivity' ? 'bg-green-500' :
                    key === 'quality' ? 'bg-blue-500' :
                    key === 'collaboration' ? 'bg-purple-500' :
                    'bg-yellow-500'
                  }`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tendances */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Tendances de Croissance
          </h3>
          <div className="space-y-4">
            {[
              { period: 'Hebdomadaire', value: 5 },
              { period: 'Mensuelle', value: 12 },
              { period: 'Trimestrielle', value: 8 }
            ].map(({ period, value }) => (
              <div key={period} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{period}</span>
                <span className={`text-sm font-medium ${
                  value > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                }`}>
                  {value > 0 ? '+' : ''}{value}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Objectifs
          </h3>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                8/10
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Objectifs Complétés</p>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
              <div
                className="h-2 bg-blue-600 dark:bg-blue-500 rounded-full"
                style={{ width: '80%' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Badges et Récompenses */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Badges et Récompenses</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {member.badges?.map((badge, index) => (
            <div key={index} className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <Award className="w-8 h-8 text-yellow-500 dark:text-yellow-400 mx-auto mb-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">{badge}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PerformanceMetrics;