import React, { useEffect, useState } from 'react';
import { Trophy, Star, Target, TrendingUp, Award, Crown, Zap, Users, Loader2 } from 'lucide-react';
import { useGamification } from '../hooks/useGamification';
import { gamificationService } from '../services/gamificationService';
import type { Achievement } from '../types/gamification';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

const GamificationHub: React.FC = () => {
  const { profile, loading, error, refresh } = useGamification();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loadingAchievements, setLoadingAchievements] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [leaderboardData, achievementsData] = await Promise.all([
        gamificationService.getLeaderboard(),
        gamificationService.getAvailableAchievements()
      ]);
      setLeaderboard(leaderboardData);
      setAchievements(achievementsData);
    } catch (err) {
      console.error('Error loading gamification data:', err);
    } finally {
      setLoadingAchievements(false);
    }
  };

  if (loading || loadingAchievements) {
    return <LoadingState message="Chargement des données de gamification..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={refresh} />;
  }

  if (!profile) {
    return <div>Aucun profil de gamification trouvé.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Profil et Niveau */}
      <div className="bg-gradient-to-r from-eyone-orange to-eyone-orange/80 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Niveau {profile.level}</h2>
            <p className="text-orange-100">
              {profile.xp} / {profile.nextLevelXp} XP pour le niveau suivant
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-orange-100">Série actuelle</div>
            <div className="text-2xl font-bold">{profile.streak.current} jours 🔥</div>
          </div>
        </div>

        <div className="w-full bg-white/20 rounded-full h-2 mb-6">
          <div
            className="bg-white h-2 rounded-full transition-all duration-500"
            style={{ width: `${(profile.xp / profile.nextLevelXp) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-5 h-5" />
              <span>Badges Gagnés</span>
            </div>
            <div className="text-2xl font-bold">{profile.badges.length}</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-5 h-5" />
              <span>Succès Débloqués</span>
            </div>
            <div className="text-2xl font-bold">
              {profile.achievements.length}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-5 h-5" />
              <span>Position Classement</span>
            </div>
            <div className="text-2xl font-bold">
              #{profile.leaderboard[0]?.position || '-'}
            </div>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Badges</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {profile.badges.map((badge, index) => (
            <div key={index} className="text-center">
              <div className={`w-16 h-16 mx-auto rounded-full ${
                badge.rarity === 'legendary' ? 'bg-yellow-500' :
                badge.rarity === 'epic' ? 'bg-purple-500' :
                badge.rarity === 'rare' ? 'bg-blue-500' :
                'bg-gray-500'
              } flex items-center justify-center`}>
                <Award className="w-8 h-8 text-white" />
              </div>
              <h4 className="font-medium text-gray-900 mt-2">{badge.name}</h4>
              <p className="text-sm text-gray-500">{badge.description}</p>
              <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${
                badge.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800' :
                badge.rarity === 'epic' ? 'bg-purple-100 text-purple-800' :
                badge.rarity === 'rare' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {badge.rarity}
              </span>
              {badge.unlockedAt && (
                <p className="text-xs text-gray-500 mt-1">
                  Obtenu le {badge.unlockedAt.toDate().toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Succès en cours */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Succès en Cours</h3>
        <div className="space-y-4">
          {achievements
            .filter(achievement => !profile.achievements.includes(achievement.id))
            .map((achievement) => (
              <div key={achievement.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                    <p className="text-sm text-gray-600">{achievement.description}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    achievement.category === 'daily' ? 'bg-green-100 text-green-800' :
                    achievement.category === 'weekly' ? 'bg-blue-100 text-blue-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {achievement.category}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progression</span>
                    <span>{achievement.progress}/{achievement.total}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-eyone-blue h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(achievement.progress / achievement.total) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 text-sm">
                  <Zap className="w-4 h-4 text-yellow-500" />
                  <span className="text-gray-600">
                    Récompense: {
                      achievement.reward.type === 'points' 
                        ? `${achievement.reward.value} points` 
                        : achievement.reward.type === 'badge'
                        ? 'Nouveau badge'
                        : 'Niveau supérieur'
                    }
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Classements */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Classements</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {leaderboard.slice(0, 3).map((ranking, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-900">Top {index + 1}</h4>
                <Crown className={`w-5 h-5 ${
                  index === 0 ? 'text-yellow-500' :
                  index === 1 ? 'text-gray-400' :
                  'text-orange-500'
                }`} />
              </div>
              <div className="text-3xl font-bold text-eyone-blue mb-2">
                {ranking.score} pts
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                <span>{ranking.userId}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GamificationHub;