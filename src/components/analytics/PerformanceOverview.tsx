import React from 'react';
import { BarChart2, TrendingUp, Users, Award } from 'lucide-react';
import type { AchievementProgress } from '../../types/achievement';

interface PerformanceOverviewProps {
  performanceStats: AchievementProgress | null;
  levelProgress: {
    currentLevel: number;
    nextLevel: number;
    pointsNeeded: number;
    progress: number;
  } | null;
}

const PerformanceOverview: React.FC<PerformanceOverviewProps> = ({ performanceStats, levelProgress }) => {
  if (!performanceStats) {
    return <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse">
      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
      <div className="space-y-6">
        <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
        <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    </div>;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Vue d'ensemble des performances</h3>

      {/* Métriques principales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Productivité</span>
            <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-xs">
              <TrendingUp className="w-3 h-3" />
              <span>+5%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {performanceStats.productivity}%
          </div>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Qualité</span>
            <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-xs">
              <TrendingUp className="w-3 h-3" />
              <span>+3%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {performanceStats.quality}%
          </div>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Collaboration</span>
            <div className="flex items-center gap-1 text-green-600 dark:text-green-400 text-xs">
              <TrendingUp className="w-3 h-3" />
              <span>+8%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {performanceStats.collaboration}%
          </div>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Innovation</span>
            <div className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400 text-xs">
              <TrendingUp className="w-3 h-3" />
              <span>+2%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {performanceStats.innovation}%
          </div>
        </div>
      </div>

      {/* Graphiques détaillés */}
      <div className="space-y-4">
        {/* Graphique de performance */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            Répartition des performances
          </h4>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400">Tâches complétées</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{performanceStats.taskCompletion.toFixed(0)}%</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 rounded-full transition-all"
                  style={{ width: `${performanceStats.taskCompletion}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400">Feedback reçus</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{performanceStats.feedbackScore.toFixed(0)}%</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-600 rounded-full transition-all"
                  style={{ width: `${performanceStats.feedbackScore}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400">Contribution à l'équipe</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{performanceStats.teamContribution.toFixed(0)}%</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-purple-600 rounded-full transition-all"
                  style={{ width: `${performanceStats.teamContribution}%` }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center text-sm mb-1">
                <span className="text-gray-600 dark:text-gray-400">Innovation</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{performanceStats.innovationScore.toFixed(0)}%</span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-600 rounded-full transition-all"
                  style={{ width: `${performanceStats.innovationScore}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Score global */}
        <div className="mt-6 bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Score global de performance</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-3">
            <div className="md:col-span-3">
              <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-full transition-all"
                  style={{ width: `${calculateOverallScore(performanceStats)}%` }}
                ></div>
              </div>
            </div>
            
            <div className="text-center md:text-right">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {calculateOverallScore(performanceStats)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Calcul du score global basé sur les différentes métriques
const calculateOverallScore = (stats: AchievementProgress): number => {
  const weights = {
    taskCompletion: 0.25,
    feedbackScore: 0.20,
    teamContribution: 0.25,
    innovationScore: 0.10,
    productivity: 0.10,
    quality: 0.05,
    collaboration: 0.03,
    innovation: 0.02
  };

  let score = 0;
  let totalWeight = 0;

  for (const [key, weight] of Object.entries(weights)) {
    if (stats[key as keyof AchievementProgress] !== undefined) {
      score += (stats[key as keyof AchievementProgress] as number) * weight;
      totalWeight += weight;
    }
  }

  return totalWeight > 0 ? Math.round(score / totalWeight) : 0;
};

export default PerformanceOverview;