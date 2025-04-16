import React, { useState } from 'react';
import { BarChart2, ArrowUp, ArrowDown, Minus, Info, TrendingUp, Target } from 'lucide-react';
import type { WellnessStats } from '../../types/wellness';

interface WellnessStatsProps {
  stats: WellnessStats | null;
}

const WellnessStats: React.FC<WellnessStatsProps> = ({ stats }) => {
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);
  
  if (!stats) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Statistiques</h3>
        <p className="text-gray-500 dark:text-gray-400 text-center">
          Aucune donnée disponible. Complétez un sondage pour voir vos statistiques.
        </p>
      </div>
    );
  }
  
  // Préparation des données pour l'affichage
  const metrics = [
    {
      label: 'Satisfaction charge de travail',
      value: stats.averageScores.workloadSatisfaction,
      info: 'Votre niveau de satisfaction concernant la charge de travail actuelle',
      color: 'bg-blue-500'
    },
    {
      label: 'Niveau de stress',
      value: stats.averageScores.stressLevel,
      info: 'Votre niveau de stress perçu (une valeur basse est positive)',
      color: 'bg-red-500',
      inverted: true
    },
    {
      label: 'Satisfaction d\'équipe',
      value: stats.averageScores.teamSatisfaction,
      info: 'Votre satisfaction concernant l\'ambiance et la collaboration d\'équipe',
      color: 'bg-green-500'
    },
    {
      label: 'Équilibre travail-vie',
      value: stats.averageScores.workLifeBalance,
      info: 'Votre perception de l\'équilibre entre vie professionnelle et vie personnelle',
      color: 'bg-purple-500'
    },
    {
      label: 'Motivation',
      value: stats.averageScores.motivation,
      info: 'Votre niveau de motivation et d\'engagement',
      color: 'bg-yellow-500'
    }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <BarChart2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        <span>Tendances de bien-être</span>
      </h3>
      
      {/* Graphiques de métriques */}
      <div className="space-y-4">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-700 dark:text-gray-300">{metric.label}</span>
                <button
                  onClick={() => setShowInfoTooltip(showInfoTooltip === metric.label ? null : metric.label)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">{metric.value.toFixed(1)}</span>
            </div>
            
            {showInfoTooltip === metric.label && (
              <div className="mb-2 p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm">
                {metric.info}
              </div>
            )}
            
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className={`h-full rounded-full transition-all ${metric.color}`}
                style={{ width: metric.inverted 
                  ? `${(1 - (metric.value / 10)) * 100}%`  // Pour le stress, une valeur basse est meilleure
                  : `${(metric.value / 10) * 100}%` 
                }}
              />
            </div>
          </div>
        ))}
      </div>
      
      {/* Tendances */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Évolution Hebdomadaire</span>
          </h4>
          
          <div className="flex items-center justify-between">
            <span className="text-gray-700 dark:text-gray-300">Tendance générale</span>
            <div className="flex items-center gap-2">
              <span className={`font-medium ${
                stats.trends.weekly.direction === 'up' ? 'text-green-600 dark:text-green-400' :
                stats.trends.weekly.direction === 'down' ? 'text-red-600 dark:text-red-400' :
                'text-blue-600 dark:text-blue-400'
              }`}>
                {stats.trends.weekly.direction === 'up' ? <ArrowUp className="w-4 h-4 inline" /> :
                 stats.trends.weekly.direction === 'down' ? <ArrowDown className="w-4 h-4 inline" /> :
                 <Minus className="w-4 h-4 inline" />}
                {stats.trends.weekly.percentage.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Target className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>Évolution Mensuelle</span>
          </h4>
          
          <div className="flex items-center justify-between">
            <span className="text-gray-700 dark:text-gray-300">Tendance générale</span>
            <div className="flex items-center gap-2">
              <span className={`font-medium ${
                stats.trends.monthly.direction === 'up' ? 'text-green-600 dark:text-green-400' :
                stats.trends.monthly.direction === 'down' ? 'text-red-600 dark:text-red-400' :
                'text-blue-600 dark:text-blue-400'
              }`}>
                {stats.trends.monthly.direction === 'up' ? <ArrowUp className="w-4 h-4 inline" /> :
                 stats.trends.monthly.direction === 'down' ? <ArrowDown className="w-4 h-4 inline" /> :
                 <Minus className="w-4 h-4 inline" />}
                {stats.trends.monthly.percentage.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WellnessStats;