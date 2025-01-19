
import React, { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, Users, Award, Target, Brain, Filter, Search, X, Calendar, Star, ArrowUp, ArrowDown, Minus } from 'lucide-react';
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
    loadData();
  }, [member.id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const tasksData = await taskService.getTasksByAssignee(member.id);
      setTasks(tasksData);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Calcul des métriques de performance
  const metrics = {
    taskCompletion: {
      total: tasks.length,
      completed: tasks.filter(t => t.status === 'done').length,
      rate: (tasks.filter(t => t.status === 'done').length / tasks.length) * 100 || 0
    },
    timeManagement: {
      onTime: tasks.filter(t => 
        t.status === 'done' && new Date(t.dueDate) >= new Date(t.completedAt)
      ).length,
      overdue: tasks.filter(t => 
        new Date(t.dueDate) < new Date() && t.status !== 'done'
      ).length
    },
    quality: {
      highQuality: tasks.filter(t => t.quality === 'high').length,
      needsImprovement: tasks.filter(t => t.quality === 'low').length,
      score: (tasks.filter(t => t.quality === 'high').length / tasks.length) * 100 || 0
    },
    productivity: {
      averageCompletionTime: tasks.reduce((acc, t) => acc + t.completionTime, 0) / tasks.length || 0,
      trend: '+15%'
    }
  };

  const resetFilters = () => {
    setFilters({
      type: 'all',
      priority: 'all',
      dateRange: {
        start: '',
        end: ''
      },
      search: ''
    });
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
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-4 mb-6">
          <img
            src={member.avatar}
            alt={member.name}
            className="w-16 h-16 rounded-full border-2 border-white"
          />
          <div>
            <h2 className="text-2xl font-bold">{member.name}</h2>
            <p className="text-blue-100">{member.role}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5" />
              <span>Taux de complétion</span>
            </div>
            <div className="text-3xl font-bold">
              {metrics.taskCompletion.rate.toFixed(1)}%
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5" />
              <span>Dans les délais</span>
            </div>
            <div className="text-3xl font-bold">
              {metrics.timeManagement.onTime}
            </div>
            <div className="text-sm text-blue-200">
              sur {metrics.taskCompletion.total} tâches
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-5 h-5" />
              <span>Score qualité</span>
            </div>
            <div className="text-3xl font-bold">
              {metrics.quality.score.toFixed(1)}%
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5" />
              <span>Productivité</span>
            </div>
            <div className="text-3xl font-bold">
              {metrics.productivity.trend}
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter className="w-4 h-4" />
              Filtres
            </button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Rechercher..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="border-t border-gray-200 pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    type: e.target.value as typeof filters.type 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Toutes les tâches</option>
                  <option value="completed">Complétées</option>
                  <option value="overdue">En retard</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priorité
                </label>
                <select
                  value={filters.priority}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    priority: e.target.value as typeof filters.priority 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Toutes les priorités</option>
                  <option value="high">Haute</option>
                  <option value="medium">Moyenne</option>
                  <option value="low">Basse</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Période
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={filters.dateRange.start}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, start: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="date"
                    value={filters.dateRange.end}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, end: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Réinitialiser les filtres */}
            {(filters.type !== 'all' || filters.priority !== 'all' || 
              filters.dateRange.start || filters.dateRange.end || filters.search) && (
              <div className="flex justify-end">
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900"
                >
                  <X className="w-4 h-4" />
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Métriques détaillées */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Progression des tâches */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Progression des tâches</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Tâches complétées</span>
                <span className="font-medium">{metrics.taskCompletion.completed}/{metrics.taskCompletion.total}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 bg-green-500 rounded-full"
                  style={{ width: `${metrics.taskCompletion.rate}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Dans les délais</span>
                <span className="font-medium">{metrics.timeManagement.onTime}/{metrics.taskCompletion.total}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 bg-blue-500 rounded-full"
                  style={{ width: `${(metrics.timeManagement.onTime / metrics.taskCompletion.total) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Qualité</span>
                <span className="font-medium">{metrics.quality.highQuality}/{metrics.taskCompletion.total}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 bg-purple-500 rounded-full"
                  style={{ width: `${metrics.quality.score}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Tendances */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Tendances</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Productivité</p>
                <p className="text-lg font-medium text-gray-900">+15%</p>
              </div>
              <ArrowUp className="w-8 h-8 text-green-500" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Qualité</p>
                <p className="text-lg font-medium text-gray-900">+8%</p>
              </div>
              <ArrowUp className="w-8 h-8 text-green-500" />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Délais</p>
                <p className="text-lg font-medium text-gray-900">-5%</p>
              </div>
              <ArrowDown className="w-8 h-8 text-red-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceMetrics;