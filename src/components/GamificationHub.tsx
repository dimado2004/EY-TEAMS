import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { gamificationService } from '../services/gamificationService';
import type { Badge } from '../types/badge';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import BackgroundVideo from './gamification/BackgroundVideo';
import GamificationProfile from './gamification/GamificationProfile';
import LevelProgress from './gamification/LevelProgress';
import StatCards from './gamification/StatCards';
import BadgeGrid from './gamification/BadgeGrid';
import Leaderboard from './gamification/Leaderboard';
import BadgeModal from './gamification/BadgeModal';

const GamificationHub: React.FC = () => {
  const { currentUser, userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  const [nextLevelInfo, setNextLevelInfo] = useState<{
    currentLevel: GamificationLevel;
    nextLevel: GamificationLevel;
    pointsNeeded: number;
    progress: number;
  } | null>(null);

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const loadData = async () => {
    if (!currentUser || !userProfile) return;

    try {
      setLoading(true);
      const [leaderboardData] = await Promise.all([
        gamificationService.getLeaderboard(10)
      ]);
      setLeaderboard(leaderboardData);

      // Calculer les informations du niveau suivant
      const nextLevel = await gamificationService.getNextLevelInfo(userProfile.points || 0);
      setNextLevelInfo(nextLevel);

      setError(null);
    } catch (err) {
      console.error('Error loading gamification data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingState message="Chargement des données de gamification..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  if (!userProfile) {
    return <div>Aucun profil trouvé.</div>;
  }

  return (
    <div className="space-y-6">
      <BackgroundVideo />

      {/* Profil et Niveau */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-900 dark:to-indigo-900 rounded-lg p-6 text-white relative overflow-hidden backdrop-blur-sm bg-opacity-90">
        {/* Effet de particules */}
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-white/10 rounded-full animate-float"
              style={{
                width: Math.random() * 6 + 'px',
                height: Math.random() * 6 + 'px',
                top: Math.random() * 100 + '%',
                left: Math.random() * 100 + '%',
                animationDuration: Math.random() * 10 + 5 + 's',
                animationDelay: `-${Math.random() * 10}s`
              }}
            />
          ))}
        </div>

        <div className="relative z-10">
          <GamificationProfile userProfile={userProfile} nextLevelInfo={nextLevelInfo} />
          <LevelProgress nextLevelInfo={nextLevelInfo} />
          <StatCards userProfile={userProfile} />
        </div>
      </div>

      {/* Badges */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 backdrop-blur-sm bg-opacity-90">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Badges</h3>
        <BadgeGrid badges={userProfile.badges || []} onSelectBadge={setSelectedBadge} />
      </div>

      {/* Classement */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 backdrop-blur-sm bg-opacity-90">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Classement</h3>
        <Leaderboard leaderboard={leaderboard} currentUserId={currentUser.uid} />
      </div>

      {/* Modale de badge */}
      {selectedBadge && (
        <BadgeModal badge={selectedBadge} onClose={() => setSelectedBadge(null)} />
      )}
    </div>
  );
};

export default GamificationHub;