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
      
      // Nettoyer et valider les données des logs
      const cleanedLogs = logsData
        .filter(log => {
          // Filtrer les logs invalides
          return log && 
                 log.id && 
                 log.timestamp && 
                 log.userName && 
                 log.details;
        })
        .map(log => ({
          ...log,
          // S'assurer que les métadonnées sont bien formatées
          metadata: log.metadata ? Object.fromEntries(
            Object.entries(log.metadata).filter(([key, value]) => 
              value !== undefined && value !== null
            )
          ) : {},
          // Nettoyer les noms d'utilisateur
          userName: log.userName || 'Utilisateur inconnu',
          // S'assurer que l'avatar existe
          userAvatar: log.userAvatar || 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png'
        }));
      
      setLogs(cleanedLogs);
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

  return (
    <div className="space-y-6 w-full px-4 sm:px-6">
      {/* En-tête */}
      <div className="bg-gradient-to-br from-purple-600 via-purple-500 to-indigo-600 rounded-xl shadow-xl overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-inner">
              <Activity className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">Journaux d'Activités</h2>
              <p className="text-purple-100 text-sm sm:text-base">Suivi des actions sur la plateforme</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
              <div className="flex items-center gap-3 mb-3 text-purple-100">
                <Activity className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Total Actions</span>
                <button
                  onClick={() => setShowInfoTooltip(showInfoTooltip === 'total' ? null : 'total')}
                  className="ml-auto hover:text-white transition-colors"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
              <div className="text-3xl font-bold text-white tracking-tight">{logs.length}</div>
              {showInfoTooltip === 'total' && (
                <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-purple-100 animate-fadeIn">
                  Nombre total d'actions enregistrées
                </div>
              )}
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
              <div className="flex items-center gap-3 mb-3 text-purple-100">
                <Clock className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Aujourd'hui</span>
                <button
                  onClick={() => setShowInfoTooltip(showInfoTooltip === 'today' ? null : 'today')}
                  className="ml-auto hover:text-white transition-colors"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
              <div className="text-3xl font-bold text-white tracking-tight">
                {logs.filter(log => 
                  log.timestamp.toDate().toDateString() === new Date().toDateString()
                ).length}
              </div>
              {showInfoTooltip === 'today' && (
                <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-purple-100 animate-fadeIn">
                  Actions effectuées aujourd'hui
                </div>
              )}
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
              <div className="flex items-center gap-3 mb-3 text-purple-100">
                <User className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Utilisateurs actifs</span>
                <button
                  onClick={() => setShowInfoTooltip(showInfoTooltip === 'users' ? null : 'users')}
                  className="ml-auto hover:text-white transition-colors"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
              <div className="text-3xl font-bold text-white tracking-tight">
                {new Set(logs.map(log => log.userId)).size}
              </div>
              {showInfoTooltip === 'users' && (
                <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-purple-100 animate-fadeIn">
                  Nombre d'utilisateurs uniques ayant effectué des actions
                </div>
              )}
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 transition-all duration-300 hover:bg-white/20 hover:shadow-lg hover:scale-[1.02] group">
              <div className="flex items-center gap-3 mb-3 text-purple-100">
                <Activity className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Types d'Actions</span>
                <button
                  onClick={() => setShowInfoTooltip(showInfoTooltip === 'types' ? null : 'types')}
                  className="ml-auto hover:text-white transition-colors"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
              <div className="text-3xl font-bold text-white tracking-tight">
                {new Set(logs.map(log => log.action)).size}
              </div>
              {showInfoTooltip === 'types' && (
                <div className="mt-3 p-2.5 bg-black/20 backdrop-blur-sm rounded-lg text-xs text-purple-100 animate-fadeIn">
                  Nombre de types d'actions différents
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher dans les journaux..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <select
                value={filters.type}
                onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value as typeof filters.type }))}
                className="appearance-none pl-4 pr-10 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
                className="appearance-none pl-4 pr-10 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
                className="appearance-none pl-4 pr-10 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
                  className="inline-flex items-center gap-2 px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Réinitialiser
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Liste des activités */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg divide-y divide-gray-100 dark:divide-gray-700 overflow-hidden">
        {logs.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center mx-auto mb-4 transform -rotate-12">
              <Activity className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-lg font-semibold">Aucune activité récente</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm">Aucune action n'a été enregistrée pour le moment.</p>
          </div>
        ) : (
          logs.map((log) => {
            const isToday = log.timestamp.toDate().toDateString() === new Date().toDateString();
            return (
              <div
                key={log.id}
                className="p-5 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-all duration-200 group"
              >
                <div className="flex gap-4 items-center">
                  <div className="flex-shrink-0">
                    <div className="w-14 h-14 rounded-2xl bg-gray-200 dark:bg-gray-700 overflow-hidden shadow-sm border-2 border-purple-100 dark:border-purple-900 group-hover:border-purple-400 transition-all">
                      <img
                        src={log.userAvatar}
                        alt={log.userName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900 dark:text-white text-base">
                            {log.userName}
                          </span>
                          <span className="text-xs text-purple-600 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/30 rounded px-2 py-0.5 font-medium">
                            {log.type.charAt(0).toUpperCase() + log.type.slice(1)}
                          </span>
                          {isToday && (
                            <span className="ml-2 px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 text-xs font-semibold animate-pulse">
                              Nouveau
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                          {log.details}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 min-w-[120px]">
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {log.timestamp.toDate().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                        <button
                          className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
                          onClick={() => navigate(`/profile/${log.userId}`)}
                          title="Voir le profil de l'utilisateur"
                        >
                          Voir le profil
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {log.metadata && Object.entries(log.metadata).map(([key, value]) => {
                        // Fonction pour formater les valeurs
                        const formatValue = (val: any): string => {
                          if (val === null || val === undefined) return 'N/A';
                          if (typeof val === 'object') {
                            if (val instanceof Date) {
                              return val.toLocaleDateString('fr-FR');
                            }
                            if (val.seconds) {
                              // Timestamp Firestore
                              return new Date(val.seconds * 1000).toLocaleDateString('fr-FR');
                            }
                            if (Array.isArray(val)) {
                              return val.length > 0 ? `${val.length} élément(s)` : 'Vide';
                            }
                            // Objet complexe
                            const keys = Object.keys(val);
                            return keys.length > 0 ? `${keys.length} propriété(s)` : 'Objet vide';
                          }
                          return String(val);
                        };

                        // Fonction pour déterminer si on affiche cette métadonnée
                        const shouldDisplay = (k: string, v: any): boolean => {
                          // Ne pas afficher les objets complexes vides ou les valeurs undefined
                          if (v === undefined || v === null) return false;
                          if (typeof v === 'object' && Object.keys(v).length === 0) return false;
                          // Ne pas afficher certaines clés trop techniques
                          const hiddenKeys = ['schedule', 'changes', 'updatedAt', 'createdAt'];
                          return !hiddenKeys.includes(k);
                        };

                        if (!shouldDisplay(key, value)) return null;

                        return (
                          <span
                            key={key}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs font-medium shadow-sm"
                            title={`${key}: ${formatValue(value)}`}
                          >
                            <span className="font-semibold text-purple-600 dark:text-purple-300">
                              {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:
                            </span>
                            <span className="truncate max-w-[120px]">
                              {formatValue(value)}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ActivityLogs;