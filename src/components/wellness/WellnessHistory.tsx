import React, { useState } from 'react';
import { History, Calendar, Filter, ChevronUp, ChevronDown, Search, X } from 'lucide-react';
import type { WellnessSurvey } from '../../types/wellness';

interface WellnessHistoryProps {
  surveys: WellnessSurvey[];
}

const WellnessHistory: React.FC<WellnessHistoryProps> = ({ surveys }) => {
  const [showFilters, setShowFilters] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [searchQuery, setSearchQuery] = useState('');
  
  // Triage des sondages
  const sortedSurveys = [...surveys].sort((a, b) => b.date.seconds - a.date.seconds);
  
  // Filtrage par date et recherche
  const filteredSurveys = sortedSurveys.filter(survey => {
    const surveyDate = new Date(survey.date.seconds * 1000);
    
    if (dateRange.start) {
      const startDate = new Date(dateRange.start);
      if (surveyDate < startDate) return false;
    }
    
    if (dateRange.end) {
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      if (surveyDate > endDate) return false;
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return survey.comments ? survey.comments.toLowerCase().includes(query) : false;
    }
    
    return true;
  });
  
  // Formatage de la date
  const formatDate = (timestamp: any) => {
    const date = new Date(timestamp.seconds * 1000);
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };
  
  // Obtenir le score d'un sondage
  const calculateSurveyScore = (survey: WellnessSurvey): number => {
    const { workloadSatisfaction, stressLevel, teamSatisfaction, workLifeBalance, motivation } = survey.responses;
    // Inverser le stress car un niveau élevé est négatif
    return (workloadSatisfaction + (10 - stressLevel) + teamSatisfaction + workLifeBalance + motivation) / 5;
  };
  
  // Obtenir la couleur en fonction du score
  const getScoreColor = (score: number): string => {
    if (score >= 8) return 'text-green-600 dark:text-green-400';
    if (score >= 6) return 'text-blue-600 dark:text-blue-400';
    if (score >= 4) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <History className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span>Historique de bien-être</span>
          </h3>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-3 py-1.5 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <Filter className="w-4 h-4" />
            <span>Filtres</span>
            {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
        
        {/* Filtres */}
        {showFilters && (
          <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="col-span-1 md:col-span-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher dans les commentaires..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Date de début
                </label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Date de fin
                </label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            
            {/* Bouton de réinitialisation des filtres */}
            {(dateRange.start || dateRange.end || searchQuery) && (
              <div className="flex justify-end mt-4">
                <button
                  onClick={() => {
                    setDateRange({ start: '', end: '' });
                    setSearchQuery('');
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                >
                  <X className="w-4 h-4" />
                  <span>Réinitialiser les filtres</span>
                </button>
              </div>
            )}
          </div>
        )}
        
        {/* Liste des sondages */}
        {filteredSurveys.length === 0 ? (
          <div className="text-center py-12">
            <History className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              {surveys.length === 0 
                ? "Vous n'avez pas encore complété de sondage de bien-être"
                : "Aucun sondage ne correspond aux critères de recherche"
              }
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredSurveys.map((survey) => {
              const surveyScore = calculateSurveyScore(survey);
              const scoreColor = getScoreColor(surveyScore);
              
              return (
                <div 
                  key={survey.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                      <span className="text-gray-700 dark:text-gray-300">
                        {formatDate(survey.date)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900 dark:text-white">Score global:</span>
                      <span className={`font-bold text-lg ${scoreColor}`}>
                        {surveyScore.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Satisfaction travail</div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {survey.responses.workloadSatisfaction}/10
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Stress</div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {survey.responses.stressLevel}/10
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Équipe</div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {survey.responses.teamSatisfaction}/10
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Équilibre</div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {survey.responses.workLifeBalance}/10
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Motivation</div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {survey.responses.motivation}/10
                      </div>
                    </div>
                  </div>
                  
                  {survey.comments && (
                    <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Commentaires
                      </div>
                      <p className="text-gray-600 dark:text-gray-400">
                        {survey.comments}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        
        {/* Statistiques simples */}
        {filteredSurveys.length > 0 && (
          <div className="mt-8 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">
              Résumé de votre historique
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Nombre de sondages</div>
                <div className="text-lg font-medium text-gray-900 dark:text-white">
                  {filteredSurveys.length}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Score moyen</div>
                <div className="text-lg font-medium text-gray-900 dark:text-white">
                  {(filteredSurveys.reduce((acc, survey) => acc + calculateSurveyScore(survey), 0) / filteredSurveys.length).toFixed(1)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Score le plus haut</div>
                <div className="text-lg font-medium text-gray-900 dark:text-white">
                  {Math.max(...filteredSurveys.map(survey => calculateSurveyScore(survey))).toFixed(1)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Score le plus bas</div>
                <div className="text-lg font-medium text-gray-900 dark:text-white">
                  {Math.min(...filteredSurveys.map(survey => calculateSurveyScore(survey))).toFixed(1)}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WellnessHistory;