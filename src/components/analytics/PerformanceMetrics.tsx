import React, { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, Users, Award, Target, Brain, Filter, Calendar, Search, X, Star, ArrowUp, ArrowDown, Minus, Clock, CheckSquare, Trophy, MessageSquare } from 'lucide-react';
import type { TeamMember } from '../../types/team';
import { usePerformanceData } from '../../hooks/usePerformanceData';
import PerformanceHeader from './PerformanceHeader';
import PerformanceOverview from './PerformanceOverview';
import PerformanceTimeline from './PerformanceTimeline';
import TaskPerformance from './TaskPerformance';
import SkillsBreakdown from './SkillsBreakdown';
import LoadingState from '../LoadingState';
import ErrorState from '../ErrorState';

interface PerformanceMetricsProps {
  member: TeamMember;
  timeframe: 'week' | 'month' | 'quarter';
}

const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ member, timeframe }) => {
  const { 
    performanceStats, 
    tasks, 
    feedback, 
    achievements, 
    levelProgress,
    loading, 
    error, 
    refresh 
  } = usePerformanceData(member.id, timeframe);
  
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

  const [showFilters, setShowFilters] = useState(false);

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

  if (error) {
    return <ErrorState error={error} onRetry={refresh} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <PerformanceHeader 
        member={member}
        stats={performanceStats}
        levelProgress={levelProgress}
        timeframe={timeframe} 
      />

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
              onClick={resetFilters}
              className="flex items-center gap-1 px-3 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {loading && !member ? (
        <LoadingState message="Chargement des métriques de performance..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Vue d'ensemble des performances */}
          <div className="lg:col-span-2">
            {loading && !performanceStats ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse">
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {[...Array(4)].map((_, index) => (
                    <div key={index} className="h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  ))}
                </div>
                <div className="space-y-4">
                  {[...Array(4)].map((_, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/12"></div>
                      </div>
                      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <PerformanceOverview
                performanceStats={performanceStats}
                levelProgress={levelProgress}
              />
            )}
          </div>
          
          {/* Dernières activités et progression */}
          <div className="space-y-6">
            {/* Progression des badges */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900 dark:text-white">Badges</h3>
                <span className="text-sm text-blue-600 dark:text-blue-400">
                  {achievements?.length || 0} débloqués
                </span>
              </div>
              
              {loading && !achievements ? (
                <div className="grid grid-cols-3 gap-3">
                  {[...Array(6)].map((_, index) => (
                    <div key={index} className="flex flex-col items-center animate-pulse">
                      <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                      <div className="mt-1 w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {achievements?.slice(0, 6).map((badge, index) => (
                    <div key={index} className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full ${
                        badge.rarity === 'legendary' ? 'bg-yellow-500' :
                        badge.rarity === 'epic' ? 'bg-purple-500' :
                        badge.rarity === 'rare' ? 'bg-blue-500' :
                        'bg-gray-400'
                      } flex items-center justify-center`}>
                        <Trophy className="w-5 h-5 text-white" />
                      </div>
                      <span className="mt-1 text-xs text-center text-gray-600 dark:text-gray-400 line-clamp-1" title={badge.name}>
                        {badge.name}
                      </span>
                    </div>
                  ))}
                  
                  {(!achievements || achievements.length === 0) && (
                    <div className="col-span-3 text-center py-4 text-gray-500 dark:text-gray-400">
                      <Award className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                      <p>Aucun badge débloqué</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Objectifs et tâches complétées */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span>Tâches terminées</span>
                </h3>
                <span className="text-sm text-blue-600 dark:text-blue-400">
                  {tasks?.filter(t => t.status === 'done').length || 0}/{tasks?.length || 0}
                </span>
              </div>
              
              {loading && !tasks ? (
                <div className="space-y-3 animate-pulse">
                  {[...Array(3)].map((_, index) => (
                    <div key={index} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                  {tasks?.filter(t => t.status === 'done')
                    .slice(0, 5)
                    .map((task) => (
                      <div key={task.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                          {task.title}
                        </h4>
                        <div className="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                          <span>{new Date(task.dueDate.seconds * 1000).toLocaleDateString()}</span>
                          <span className={`px-2 py-1 rounded-full ${
                            task.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                            'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    ))}
                  
                  {(!tasks || tasks.filter(t => t.status === 'done').length === 0) && (
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                      <CheckSquare className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                      <p>Aucune tâche terminée</p>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Feedbacks */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-green-600 dark:text-green-400" />
                  <span>Feedbacks reçus</span>
                </h3>
                <span className="text-sm text-green-600 dark:text-green-400">
                  {feedback?.length || 0}
                </span>
              </div>
              
              {loading && !feedback ? (
                <div className="space-y-3 animate-pulse">
                  {[...Array(3)].map((_, index) => (
                    <div key={index} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                  {feedback?.slice(0, 3).map((item) => (
                    <div key={item.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex items-start gap-2 mb-2">
                        <img src={item.from.avatar} alt={item.from.name} className="w-6 h-6 rounded-full" />
                        <div>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {item.from.name}
                          </span>
                          <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                            {item.type}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                        {item.content}
                      </p>
                      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        {new Date(item.timestamp.seconds * 1000).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                  
                  {(!feedback || feedback.length === 0) && (
                    <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                      <MessageSquare className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                      <p>Aucun feedback reçu</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Répartition des tâches */}
      {loading && !tasks ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-3 gap-6">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="h-48 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      ) : (
        <TaskPerformance tasks={tasks} />
      )}
      
      {/* Timeline des activités */}
      {loading && (!tasks || !feedback) ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
          <div className="space-y-6">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="pl-8 border-l-2 border-gray-200 dark:border-gray-700">
                <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded ml-4"></div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <PerformanceTimeline tasks={tasks} feedback={feedback} timeframe={timeframe} />
      )}
      
      {/* Répartition des compétences */}
      {loading && !member ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(2)].map((_, index) => (
              <div key={index} className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      ) : (
        <SkillsBreakdown member={member} tasks={tasks || []} />
      )}
    </div>
  );
};

export default PerformanceMetrics;