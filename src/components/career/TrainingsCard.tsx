import React, { useState } from 'react';
import { Book, GraduationCap, Clock, Calendar, Trash, CheckCircle, Plus, Filter, X } from 'lucide-react';
import type { Training } from '../../types/career';

interface TrainingsCardProps {
  trainings: {
    completed: Training[];
    planned: Training[];
  };
  onAddTraining: () => void;
  onCompleteTraining: (trainingId: string) => void;
}

const TrainingsCard: React.FC<TrainingsCardProps> = ({ 
  trainings,
  onAddTraining,
  onCompleteTraining
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    type: 'all',
    status: 'all',
    search: ''
  });

  // Formatter la date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
  };
  
  // Filtrer les formations
  const filteredPlanned = trainings.planned.filter(training => {
    if (filters.type !== 'all' && training.type !== filters.type) return false;
    if (filters.status !== 'all' && training.status !== filters.status) return false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        training.name.toLowerCase().includes(searchLower) ||
        training.provider.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });
  
  const filteredCompleted = trainings.completed.filter(training => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        training.name.toLowerCase().includes(searchLower) ||
        training.provider.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });
  
  // Obtenir les types de formation uniques pour les filtres
  const getUniqueTrainingTypes = () => {
    const types = new Set<string>();
    [...trainings.planned, ...trainings.completed].forEach(training => {
      types.add(training.type);
    });
    return Array.from(types);
  };
  
  const trainingTypes = getUniqueTrainingTypes();
  
  return (
    <div className="space-y-6">
      {/* Formations planifiées */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Book className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Formations planifiées</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-1 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 rounded"
              title="Filtrer"
            >
              <Filter className="w-4 h-4" />
            </button>
            <button
              onClick={onAddTraining}
              className="flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter</span>
            </button>
          </div>
        </div>
        
        {/* Filtres */}
        {showFilters && (
          <div className="bg-gray-50 dark:bg-gray-700/30 p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[200px]">
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Rechercher..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              {trainingTypes.length > 0 && (
                <select
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">Tous les types</option>
                  {trainingTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              )}
              
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Tous les statuts</option>
                <option value="planned">Planifié</option>
                <option value="in_progress">En cours</option>
              </select>
              
              {(filters.type !== 'all' || filters.status !== 'all' || filters.search) && (
                <button
                  onClick={() => setFilters({ type: 'all', status: 'all', search: '' })}
                  className="flex items-center gap-1 px-3 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
                >
                  <X className="w-4 h-4" />
                  <span>Réinitialiser</span>
                </button>
              )}
            </div>
          </div>
        )}
        
        <div className="p-4">
          {filteredPlanned.length === 0 ? (
            <div className="text-center py-8">
              <Book className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Aucune formation planifiée</p>
              <button
                onClick={onAddTraining}
                className="mt-3 text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline"
              >
                Planifier votre première formation
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPlanned.map((training) => (
                <div
                  key={training.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-900 dark:text-white">{training.name}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${
                          training.status === 'in_progress' 
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                        }`}>
                          {training.status === 'in_progress' ? 'En cours' : 'Planifié'}
                        </span>
                      </div>
                      
                      <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        <p>Formateur: {training.provider}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Calendar className="w-3 h-3" />
                          <span>Date cible: {formatDate(training.targetDate)}</span>
                        </div>
                      </div>
                      
                      <div className="mt-2">
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs">
                          {training.type}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <button
                        onClick={() => onCompleteTraining(training.id)}
                        className="p-1 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 rounded"
                        title="Marquer comme terminé"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Formations complétées */}
      {trainings.completed.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-green-600 dark:text-green-400" />
              Formations terminées ({filteredCompleted.length})
            </h3>
          </div>
          
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCompleted.map((training) => (
                <div
                  key={training.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-green-50 dark:bg-green-900/10"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{training.name}</h4>
                      
                      <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        <p>Formateur: {training.provider}</p>
                        {training.completedAt && (
                          <div className="flex items-center gap-1 mt-1">
                            <CheckCircle className="w-3 h-3 text-green-500" />
                            <span>Complété le {formatDate(training.completedAt)}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-2">
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full text-xs">
                          {training.type}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainingsCard;