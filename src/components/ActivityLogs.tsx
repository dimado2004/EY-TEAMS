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

const ActivityLogs: React.FC = () => {
  const { userProfile } = useAuth();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showFilters, setShowFilters] = useState(false);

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
          <div className="bg-red-100 text-red-800 rounded-full p-3 mx-auto mb-4 w-fit">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès non autorisé</h2>
          <p className="text-gray-600">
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
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Journaux d'Activités</h2>
            <p className="text-indigo-100">Suivi des actions sur la plateforme</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5" />
              <span>Total Actions</span>
            </div>
            <div className="text-3xl font-bold">{logs.length}</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5" />
              <span>Aujourd'hui</span>
            </div>
            <div className="text-3xl font-bold">
              {logs.filter(log => 
                log.timestamp.toDate().toDateString() === new Date().toDateString()
              ).length}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-5 h-5" />
              <span>Utilisateurs Actifs</span>
            </div>
            <div className="text-3xl font-bold">
              {new Set(logs.map(log => log.userId)).size}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5" />
              <span>Types d'Actions</span>
            </div>
            <div className="text-3xl font-bold">
              {new Set(logs.map(log => log.action)).size}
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
                placeholder="Rechercher dans les journaux..."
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
                  Type d'activité
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    type: e.target.value as typeof filters.type 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Tous les types</option>
                  <option value="task">Tâches</option>
                  <option value="project">Projets</option>
                  <option value="feedback">Feedback</option>
                  <option value="achievement">Réalisations</option>
                  <option value="user">Utilisateurs</option>
                  <option value="settings">Paramètres</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Action
                </label>
                <select
                  value={filters.action}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    action: e.target.value as typeof filters.action 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Toutes les actions</option>
                  <option value="create">Création</option>
                  <option value="update">Modification</option>
                  <option value="delete">Suppression</option>
                  <option value="complete">Complétion</option>
                  <option value="award">Récompense</option>
                  <option value="assign">Attribution</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Utilisateur
                </label>
                <select
                  value={filters.user}
                  onChange={(e) => setFilters(prev => ({ ...prev, user: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Tous les utilisateurs</option>
                  {Array.from(new Set(logs.map(log => log.userId))).map(userId => {
                    const log = logs.find(l => l.userId === userId);
                    return (
                      <option key={userId} value={userId}>
                        {log?.userName}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date de début
                </label>
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    dateRange: { ...prev.dateRange, start: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date de fin
                </label>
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

            {/* Réinitialiser les filtres */}
            {(filters.type !== 'all' || filters.action !== 'all' || filters.user !== 'all' || 
              filters.dateRange.start || filters.dateRange.end || filters.search) && (
              <div className="flex justify-end">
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

      {/* Liste des activités */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          {logs.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Aucune activité ne correspond à vos critères</p>
            </div>
          ) : (
            <div className="space-y-4">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-shrink-0">
                    {log.type === 'task' && <CheckSquare className="w-5 h-5 text-blue-500" />}
                    {log.type === 'project' && <Package className="w-5 h-5 text-purple-500" />}
                    {log.type === 'feedback' && <MessageSquare className="w-5 h-5 text-green-500" />}
                    {log.type === 'achievement' && <Award className="w-5 h-5 text-yellow-500" />}
                    {log.type === 'user' && <User className="w-5 h-5 text-indigo-500" />}
                    {log.type === 'settings' && <Settings className="w-5 h-5 text-gray-500" />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <img
                            src={log.userAvatar}
                            alt={log.userName}
                            className="w-6 h-6 rounded-full"
                          />
                          <span className="font-medium text-gray-900">{log.userName}</span>
                          <span className="text-gray-500">•</span>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            log.action === 'create' ? 'bg-green-100 text-green-800' :
                            log.action === 'update' ? 'bg-blue-100 text-blue-800' :
                            log.action === 'delete' ? 'bg-red-100 text-red-800' :
                            log.action === 'complete' ? 'bg-purple-100 text-purple-800' :
                            log.action === 'award' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {log.action}
                          </span>
                        </div>
                        <p className="mt-1 text-gray-600">
                          {log.details}
                          {log.targetName && (
                            <span className="inline-flex items-center gap-1 ml-1">
                              <ChevronRight className="w-4 h-4" />
                              <span className="font-medium">{log.targetName}</span>
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="text-sm text-gray-500 whitespace-nowrap">
                        {log.timestamp.toDate().toLocaleString()}
                      </div>
                    </div>

                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {Object.entries(log.metadata).map(([key, value]) => (
                          <span
                            key={key}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                          >
                            {key}: {value.toString()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;