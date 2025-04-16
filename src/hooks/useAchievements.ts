import { useState, useEffect } from 'react';
import { achievementService } from '../services/achievementService';
import type { Badge } from '../types/badge';
import type { AchievementProgress } from '../types/achievement';

export const useAchievements = (memberId: string | null) => {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [stats, setStats] = useState<AchievementProgress | null>(null);
  const [recentAchievements, setRecentAchievements] = useState<Badge[]>([]);
  const [levelProgress, setLevelProgress] = useState<{
    currentLevel: number;
    nextLevel: number;
    pointsNeeded: number;
    progress: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (memberId) {
      loadAchievementData(memberId);
    }
  }, [memberId]);

  const loadAchievementData = async (id: string) => {
    try {
      setLoading(true);
      const [badgesData, statsData, recentData, levelData] = await Promise.all([
        achievementService.getMemberAchievements(id),
        achievementService.getMemberStats(id),
        achievementService.getRecentAchievements(id),
        achievementService.getLevelProgress(id)
      ]);

      setBadges(badgesData);
      setStats(statsData);
      setRecentAchievements(recentData);
      setLevelProgress(levelData);
      setError(null);
    } catch (err) {
      console.error('Error loading achievement data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return { 
    badges, 
    stats, 
    recentAchievements, 
    levelProgress, 
    loading, 
    error, 
    refresh: (id: string) => loadAchievementData(id)
  };
};