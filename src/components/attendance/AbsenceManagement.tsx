import React, { useState } from 'react';
import { Calendar, Clock, AlertCircle, Check, X, Eye, Filter, Search, ChevronDown, ChevronUp } from 'lucide-react';
import type { Absence } from '../../types/attendance';
import type { UserProfile } from '../../types/auth';

interface AbsenceManagementProps {
  absences: Absence[];
  users: UserProfile[];
  onApprove: (absenceId: string) => Promise<void>;
  onReject: (absenceId: string) => Promise<void>;
}

const AbsenceManagement: React.FC<AbsenceManagementProps> = ({
  absences,
  users,
  onApprove,
  onReject
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all' as 'all' | 'pending' | 'approved' | 'rejected',
    type: 'all' as 'all' | 'vacation' | 'sick' | 'personal' | 'other',
    dateRange: {
      start: '',
      end: ''
    },
    search: ''
  });

  const getStatusColor = (status: Absence['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getTypeLabel = (type: Absence['type']) => {
    switch (type) {
      case 'vacation':
        return 'Congés payés';
      case 'sick':
        return 'Maladie';
      case 'personal':
        return 'Congé personnel';
      case 'other':
        return 'Autre';
    }
  };

  // Filtrer les absences
  const filteredAbsences = absences.filter(absence => {
    if (filters.status !== 'all' && absence.status !== filters.status) return false;
    if (filters.type !== 'all' && absence.type !== filters.type) return false;
    
    if (filters.dateRange.start) {
      const startDate = new Date(filters.dateRange.start);
      const absenceStart = new Date(absence.startDate.seconds * 1000);
      if (absenceStart < startDate) return false;
    }
    
    if (filters.dateRange.end) {
      const endDate = new Date(filters.dateRange.end);
      const absenceEnd = new Date(absence.endDate.seconds * 1000);
      if (absenceEnd > endDate) return false;
    }

    if (filters.search) {
      const user = users.find(u => u.uid === absence.userId);
      const searchLower = filters.search.toLowerCase();
      return (
        user?.displayName?.toLowerCase().includes(searchLower) ||
        user?.email.toLowerCase().includes(searchLower) ||
        absence.reason.toLowerCase().includes(searchLower)
      );
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Rechercher une absence..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <Filter className="w-4 h-4" />
            Filtres
            {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Statut
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    status: e.target.value as typeof filters.status 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="approved">Approuvé</option>
                  <option value="rejected">Refusé</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Type
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    type: e.target.value as typeof filters.type 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">Tous les types</option>
                  <option value="vacation">Congés payés</option>
                  <option value="sick">Maladie</option>
                  <option value="personal">Congé personnel</option>
                  <option value="other">Autre</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Date de début
                </label>
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    dateRange: { ...prev.dateRange, start: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Date de fin
                </label>
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    dateRange: { ...prev.dateRange, end: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            {/* Réinitialiser les filtres */}
            {(filters.status !== 'all' || filters.type !== 'all' || 
              filters.dateRange.start || filters.dateRange.end || filters.search) && (
              <div className="flex justify-end mt-4">
                <button
                  onClick={() => setFilters({
                    status: 'all',
                    type: 'all',
                    dateRange: { start: '', end: '' },
                    search: ''
                  })}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Liste des absences */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <div className="p-6">
          {filteredAbsences.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">Aucune absence ne correspond à vos critères</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAbsences.map((absence) => {
                const user = users.find(u => u.uid === absence.userId);
                
                return (
                  <div
                    key={absence.id}
                    className="border border-gray-100 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <img
                          src={user?.avatar || 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png'}
                          alt={user?.displayName || user?.email}
                          className="w-10 h-10 rounded-full"
                        />
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {user?.displayName || user?.email}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(absence.status)}`}>
                              {absence.status === 'pending' ? 'En attente' :
                               absence.status === 'approved' ? 'Approuvé' : 'Refusé'}
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {getTypeLabel(absence.type)}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                            {absence.reason}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                            <span>
                              Du {new Date(absence.startDate.seconds * 1000).toLocaleDateString()}
                            </span>
                            <span>
                              au {new Date(absence.endDate.seconds * 1000).toLocaleDateString()}
                            </span>
                            {absence.halfDay && (
                              <span>
                                ({absence.period === 'morning' ? 'Matin' : 'Après-midi'})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {absence.status === 'pending' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onApprove(absence.id)}
                            className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg"
                            title="Approuver"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => onReject(absence.id)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                            title="Refuser"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AbsenceManagement;