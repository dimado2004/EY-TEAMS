import React, { useState, useEffect } from 'react';
import { 
  Activity, Search, Filter, Calendar, User, Package, MessageSquare, TrendingUp, Target, Brain, Clock, DollarSign, Star, AlertTriangle, Filter as FilterIcon,
  ChevronRight, ArrowUp, ArrowDown, Minus, Activity as ActivityIcon, Zap, Info, X,
  Eye, Search as SearchIcon
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { activityLogService } from '../services/activityLogService';
import type { ActivityLog } from '../types/activityLog';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import { useNavigate } from 'react-router-dom';

const ActivityLogs: React.FC = () => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);

  // États des filtres
  const [filters, setFilters] = useState({
    type: 'all' as 'all' | ActivityLog['type'],
    action: 'all' as 'all' | ActivityLog['action'],
    user: 'all',
    dateRange: {
      start: '',
      end: ''
    },
    search: ''
  });

  useEffect(() => {
    if (userProfile?.role === 'superadmin') {
      loadLogs();
    }
  }, [userProfile]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const logsData = await activityLogService.getLogs(100);
      setLogs(logsData);
      setError(null);
    } catch (err) {
      console.error('Error loading activity logs:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Si l'utilisateur n'est pas superadmin, afficher un message d'accès refusé
  if (userProfile?.role !== 'superadmin') {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded-full p-3 mx-auto mb-4 w-fit">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Accès non autorisé</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Seuls les super-administrateurs peuvent accéder aux journaux d'activités.
          </p>
        </div>
      </div>
    );
  }

  // Le reste du code du composant reste inchangé...
  // [Le code existant continue ici]

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-900 dark:to-purple-900 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Journaux d'Activités</h2>
            <p className="text-indigo-100 dark:text-indigo-200">Suivi des actions sur la plateforme</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5" />
              <span>Total Actions</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'total' ? null : 'total')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">{logs.length}</div>
            {showInfoTooltip === 'total' && (
              <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
                Nombre total d'actions enregistrées
              </div>
            )}
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5" />
              <span>Aujourd'hui</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'today' ? null : 'today')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">
              {logs.filter(log => 
                log.timestamp.toDate().toDateString() === new Date().toDateString()
              ).length}
            </div>
            {showInfoTooltip === 'today' && (
              <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
                Actions effectuées aujourd'hui
              </div>
            )}
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-5 h-5" />
              <span>Utilisateurs actifs</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'users' ? null : 'users')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">
              {new Set(logs.map(log => log.userId)).size}
            </div>
            {showInfoTooltip === 'users' && (
              <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
                Nombre d'utilisateurs uniques ayant effectué des actions
              </div>
            )}
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5" />
              <span>Types d'Actions</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'types' ? null : 'types')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">
              {new Set(logs.map(log => log.action)).size}
            </div>
            {showInfoTooltip === 'types' && (
              <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
                Nombre de types d'actions différents
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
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
            <option value="task">Tâches</option>
            <option value="project">Projets</option>
            <option value="feedback">Feedback</option>
            <option value="achievement">Réalisations</option>
            <option value="user">Utilisateurs</option>
            <option value="settings">Paramètres</option>
          </select>

          <select
            value={filters.action}
            onChange={(e) => setFilters(prev => ({ ...prev, action: e.target.value as typeof filters.action }))}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">Toutes les actions</option>
            <option value="create">Création</option>
            <option value="update">Modification</option>
            <option value="delete">Suppression</option>
            <option value="complete">Complétion</option>
            <option value="award">Récompense</option>
            <option value="assign">Attribution</option>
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

          {(filters.type !== 'all' || filters.action !== 'all' || filters.user !== 'all' || 
            filters.dateRange.start || filters.dateRange.end || filters.search) && (
            <button
              onClick={() => setFilters({
                type: 'all',
                action: 'all',
                user: 'all',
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

      {/* Liste des activités */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md divide-y divide-gray-100 dark:divide-gray-700">
        {logs.length === 0 ? (
          <div className="p-8 text-center">
            <Activity className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">Aucune activité ne correspond à vos critères</p>
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <img
                    src={log.userAvatar}
                    alt={log.userName}
                    className="w-10 h-10 rounded-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {log.userName}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">
                        {log.details}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      log.type === 'task' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
                      log.type === 'project' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' :
                      log.type === 'feedback' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                      log.type === 'achievement' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                      log.type === 'user' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                    }`}>
                      {log.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {log.timestamp.toDate().toLocaleString()}
                    </span>
                    {log.metadata && Object.entries(log.metadata).map(([key, value]) => (
                      <span
                        key={key}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs"
                      >
                        {key}: {value.toString()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityLogs;