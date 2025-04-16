import React from 'react';
import { Trophy, Star, Target, Zap, Award, Clock, Brain } from 'lucide-react';
import type { TeamMember } from '../../types/team';
import type { AchievementProgress } from '../../types/achievement';

interface PerformanceHeaderProps {
  member: TeamMember;
  stats: AchievementProgress | null;
  levelProgress: {
    currentLevel: number;
    nextLevel: number;
    pointsNeeded: number;
    progress: number;
  } | null;
  timeframe: 'week' | 'month' | 'quarter';
}

const PerformanceHeader: React.FC<PerformanceHeaderProps> = ({ member, stats, levelProgress, timeframe }) => {
  // Pour éviter le clignotement pendant le chargement, utiliser des valeurs par défaut
  const defaultStats = {
    taskCompletion: 0,
    feedbackScore: 0, 
    teamContribution: 0,
    innovationScore: 0
  };

  // Utiliser les stats disponibles ou les valeurs par défaut
  const displayStats = stats || defaultStats;

  return (
    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
      <div className="flex items-center gap-4 mb-6">
        <img
          src={member.avatar}
          alt={member.name}
          className="w-16 h-16 rounded-full border-2 border-white dark:border-gray-800"
        />
        <div>
          <h2 className="text-2xl font-bold">{member.name}</h2>
          <div className="flex items-center gap-3">
            <span className="text-blue-100 dark:text-blue-200">{member.role}</span>
            <div className="h-4 w-px bg-blue-400/30" />
            <div className="flex items-center gap-1">
              <Trophy className="w-4 h-4 text-yellow-300" />
              <span className="text-blue-100 dark:text-blue-200">Niveau {member.level}</span>
            </div>
          </div>
        </div>
        <div className="ml-auto text-right">
          <div className="flex items-center gap-2 justify-end">
            <Star className="w-5 h-5 text-yellow-300" />
            <span className="text-2xl font-bold">{member.points} XP</span>
          </div>
          {levelProgress && (
            <div className="text-xs text-blue-200">
              {levelProgress.pointsNeeded} XP jusqu'au niveau {levelProgress.nextLevel}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5" />
            <span>Tâches</span>
          </div>
          <div className="text-2xl font-bold">{displayStats.taskCompletion.toFixed(0)}%</div>
          <div className="text-sm text-blue-200">Taux de complétion</div>
        </div>
        
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5" />
            <span>Feedback</span>
          </div>
          <div className="text-2xl font-bold">{displayStats.feedbackScore.toFixed(0)}%</div>
          <div className="text-sm text-blue-200">Score de feedback</div>
        </div>
        
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-5 h-5" />
            <span>Contribution</span>
          </div>
          <div className="text-2xl font-bold">{displayStats.teamContribution.toFixed(0)}%</div>
          <div className="text-sm text-blue-200">Impact sur l'équipe</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5" />
            <span>Innovation</span>
          </div>
          <div className="text-2xl font-bold">{displayStats.innovationScore.toFixed(0)}%</div>
          <div className="text-sm text-blue-200">Score d'innovation</div>
        </div>
      </div>
      
      {/* Barre de progression du niveau - conditionnelle à la disponibilité des données */}
      {levelProgress && (
        <div className="mt-6">
          <div className="flex justify-between text-sm mb-1">
            <span>Niveau {levelProgress.currentLevel}</span>
            <span>Niveau {levelProgress.nextLevel}</span>
          </div>
          <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-400 to-yellow-300"
              style={{ width: `${levelProgress.progress}%` }}
            ></div>
          </div>
          <div className="mt-1 text-sm text-center text-blue-100">
            {levelProgress.pointsNeeded} XP nécessaires pour le prochain niveau
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformanceHeader;