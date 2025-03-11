import React from 'react';
import { Crown } from 'lucide-react';
import type { UserProfile } from '../../types/auth';
import type { GamificationLevel } from '../../types/gamification';

interface GamificationProfileProps {
  userProfile: UserProfile;
  nextLevelInfo: {
    currentLevel: GamificationLevel;
    nextLevel: GamificationLevel;
    pointsNeeded: number;
    progress: number;
  } | null;
}

const GamificationProfile: React.FC<GamificationProfileProps> = ({
  userProfile,
  nextLevelInfo
}) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 bg-white/20 rounded-full blur-xl animate-pulse" />
          <img
            src={userProfile.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'}
            alt={userProfile.displayName || userProfile.email}
            className="w-16 h-16 rounded-full border-2 border-white dark:border-gray-800 relative z-10"
          />
        </div>
        <div>
          <h2 className="text-2xl font-bold">{userProfile.displayName || userProfile.email}</h2>
          <div className="flex items-center gap-2 text-purple-200 dark:text-purple-300">
            <Crown className="w-4 h-4" />
            <span>{nextLevelInfo?.currentLevel.title || 'Niveau 1'}</span>
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm text-purple-200 dark:text-purple-300">Points XP</div>
        <div className="text-3xl font-bold">{userProfile.points || 0}</div>
      </div>
    </div>
  );
};

export default GamificationProfile;