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
import LevelBadges from './gamification/LevelBadges';
import Leaderboard from './gamification/Leaderboard';
import BadgeModal from './gamification/BadgeModal';
import LevelInfoModal from './gamification/LevelInfoModal';
import LevelsCard from './gamification/LevelsCard';
import StreakTracker from './gamification/StreakTracker';
import StreakRewardsModal from './gamification/StreakRewardsModal';
import { GAMIFICATION_LEVELS } from '../types/gamification';

const GamificationHub: React.FC = () => {
  const { currentUser, userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  const [showLevelInfoModal, setShowLevelInfoModal] = useState(false);
  const [showStreakRewardsModal, setShowStreakRewardsModal] = useState(false);
  const [streakInfo, setStreakInfo] = useState({
    days: 0,
    bonusPoints: 50,
    isStreakMaintained: false
  });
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

  const handleStreakUpdate = async (newStreak: number) => {
    if (!userProfile) return;
    
    setStreakInfo({
      days: newStreak,
      bonusPoints: 50,
      isStreakMaintained: newStreak > 1
    });
    
    setShowStreakRewardsModal(true);
    
    // Recharger les données pour afficher les points mis à jour
    await loadData();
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
          <LevelProgress 
            nextLevelInfo={nextLevelInfo} 
            onShowLevelInfo={() => setShowLevelInfoModal(true)} 
          />
          <StatCards userProfile={userProfile} />
        </div>
      </div>

      {/* Grille principale avec Streak Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Série actuelle */}
        <div>
          <StreakTracker 
            streak={userProfile.streak || { current: 0, longest: 0, lastActive: '' }}
            onStreakUpdate={handleStreakUpdate}
          />
          
          {/* Niveaux */}
          <div className="mt-6">
            <LevelsCard 
              userLevel={userProfile.level || 1} 
              userPoints={userProfile.points || 0} 
              onViewAllLevels={() => setShowLevelInfoModal(true)}
            />
          </div>
          
          {/* Classement */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 backdrop-blur-sm bg-opacity-90 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Classement</h3>
            <Leaderboard leaderboard={leaderboard} currentUserId={currentUser.uid} />
          </div>
        </div>
        
        {/* Badges et réalisations */}
        <div className="lg:col-span-2">
          {/* Badges de niveau */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 backdrop-blur-sm bg-opacity-90">
            <LevelBadges 
              userLevel={userProfile.level || 1} 
              userBadges={userProfile.badges || []}
              onSelectBadge={setSelectedBadge}
            />
          </div>
          
          {/* Tous les badges */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 backdrop-blur-sm bg-opacity-90 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Tous les badges</h3>
            <BadgeGrid badges={userProfile.badges || []} onSelectBadge={setSelectedBadge} />
          </div>
        </div>
      </div>
      
      {/* Modale de badge */}
      {selectedBadge && (
        <BadgeModal badge={selectedBadge} onClose={() => setSelectedBadge(null)} />
      )}
      
      {/* Modale d'information sur les niveaux */}
      {showLevelInfoModal && (
        <LevelInfoModal 
          onClose={() => setShowLevelInfoModal(false)}
          levels={GAMIFICATION_LEVELS}
          currentLevel={userProfile.level || 1}
        />
      )}
      
      {/* Modale de récompense de série */}
      {showStreakRewardsModal && (
        <StreakRewardsModal
          onClose={() => setShowStreakRewardsModal(false)}
          streakDays={streakInfo.days}
          bonusPoints={streakInfo.bonusPoints}
          isStreakMaintained={streakInfo.isStreakMaintained}
        />
      )}
    </div>
  );
};

export default GamificationHub;