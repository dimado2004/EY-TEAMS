import React from 'react';
import type { GamificationLevel } from '../../types/gamification';

interface LevelProgressProps {
  nextLevelInfo: {
    currentLevel: GamificationLevel;
    nextLevel: GamificationLevel;
    pointsNeeded: number;
    progress: number;
  } | null;
}

const LevelProgress: React.FC<LevelProgressProps> = ({ nextLevelInfo }) => {
  if (!nextLevelInfo) return null;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span>Niveau {nextLevelInfo.currentLevel.level}</span>
        <span>Niveau {nextLevelInfo.nextLevel.level}</span>
      </div>
      <div className="relative">
        <div className="w-full bg-white/20 dark:bg-white/10 rounded-full h-2">
          <div
            className="absolute h-2 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full transition-all duration-500"
            style={{ width: `${nextLevelInfo.progress}%` }}
          />
        </div>
      </div>
      <div className="text-sm text-purple-200 dark:text-purple-300">
        {nextLevelInfo.pointsNeeded} XP jusqu'au prochain niveau
      </div>
    </div>
  );
};

export default LevelProgress;