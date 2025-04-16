import React from 'react';
import { Trophy, Star, ChevronRight } from 'lucide-react';
import type { GamificationLevel } from '../../types/gamification';

interface LevelsCardProps {
  userLevel: number;
  userPoints: number;
  onViewAllLevels: () => void;
}

const LevelsCard: React.FC<LevelsCardProps> = ({ userLevel, userPoints, onViewAllLevels }) => {
  // Niveau actuel
  const getLevelTitle = (level: number) => {
    return GAMIFICATION_LEVELS.find(l => l.level === level)?.title || 'Bénéficiaire';
  };
  
  // Prochains niveaux à atteindre (3 prochains)
  const getNextLevels = () => {
    return GAMIFICATION_LEVELS
      .filter(level => level.level > userLevel)
      .sort((a, b) => a.level - b.level)
      .slice(0, 3);
  };
  
  const nextLevels = getNextLevels();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 backdrop-blur-sm bg-opacity-90">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />
          Niveaux & Progression
        </h3>
        <button 
          onClick={onViewAllLevels}
          className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium flex items-center gap-1"
        >
          Tous les niveaux
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Current Level */}
      <div className="mb-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
              {userLevel}
            </div>
            <div>
              <div className="font-semibold text-indigo-900 dark:text-indigo-300">{getLevelTitle(userLevel)}</div>
              <div className="text-sm text-indigo-700 dark:text-indigo-400">{userPoints} XP</div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400">
            <Star className="w-5 h-5 fill-yellow-500 text-yellow-500" />
            <Star className="w-5 h-5 fill-yellow-500 text-yellow-500" />
            <Star className="w-5 h-5 fill-yellow-500 text-yellow-500" />
          </div>
        </div>
      </div>

      <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-3">Prochains niveaux</h4>
      <div className="space-y-3">
        {nextLevels.map(level => (
          <div key={level.level} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-400 font-medium">
                {level.level}
              </div>
              <div>
                <div className="font-medium text-gray-900 dark:text-white">{level.title}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{level.minPoints.toLocaleString()} XP requis</div>
              </div>
            </div>
            <div className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
              +{level.minPoints - userPoints} XP
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Import this here to avoid needing to pass it as a prop
import { GAMIFICATION_LEVELS } from '../../types/gamification';

export default LevelsCard;