import React from 'react';
import { Trophy, Star, Target, TrendingUp, Award, Crown, Zap, Users } from 'lucide-react';

const GamificationHub: React.FC = () => {
  const mockProfile = {
    level: 12,
    xp: 2500,
    nextLevelXp: 3000,
    badges: [
      { name: 'Expert Technique', description: 'Maîtrise exceptionnelle des compétences techniques', rarity: 'epic' },
      { name: 'Leader', description: 'Excellence en leadership d\'équipe', rarity: 'legendary' },
      { name: 'Innovateur', description: 'Contributions innovantes au projet', rarity: 'rare' }
    ],
    achievements: [
      {
        id: '1',
        title: 'Sprint Champion',
        description: 'Complétez toutes vos tâches du sprint avant la deadline',
        progress: 8,
        total: 10,
        category: 'weekly',
        reward: { type: 'points', value: 500 },
        completed: false
      },
      {
        id: '2',
        title: 'Mentor',
        description: 'Aidez 3 collègues à atteindre leurs objectifs',
        progress: 2,
        total: 3,
        category: 'monthly',
        reward: { type: 'badge', value: 'mentor_badge' },
        completed: false
      }
    ],
    streak: {
      current: 5,
      longest: 12,
      lastActive: new Date().toISOString()
    },
    leaderboard: [
      { position: 2, score: 2500, category: 'Performance' },
      { position: 1, score: 1800, category: 'Collaboration' },
      { position: 3, score: 2100, category: 'Innovation' }
    ]
  };

  return (
    <div className="space-y-6">
      {/* Profil et Niveau */}
      <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Niveau {mockProfile.level}</h2>
            <p className="text-yellow-100">
              {mockProfile.xp} / {mockProfile.nextLevelXp} XP pour le niveau suivant
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-yellow-100">Série actuelle</div>
            <div className="text-2xl font-bold">{mockProfile.streak.current} jours 🔥</div>
          </div>
        </div>

        <div className="w-full bg-white/20 rounded-full h-2 mb-6">
          <div
            className="bg-white h-2 rounded-full transition-all duration-500"
            style={{ width: `${(mockProfile.xp / mockProfile.nextLevelXp) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-5 h-5" />
              <span>Badges Gagnés</span>
            </div>
            <div className="text-2xl font-bold">{mockProfile.badges.length}</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-5 h-5" />
              <span>Succès Débloqués</span>
            </div>
            <div className="text-2xl font-bold">
              {mockProfile.achievements.filter(a => a.completed).length}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-5 h-5" />
              <span>Position Classement</span>
            </div>
            <div className="text-2xl font-bold">
              #{mockProfile.leaderboard[0]?.position || '-'}
            </div>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Badges</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {mockProfile.badges.map((badge, index) => (
            <div key={index} className="text-center">
              <div className={`w-16 h-16 mx-auto rounded-full ${
                badge.rarity === 'legendary' ? 'bg-yellow-500' :
                badge.rarity === 'epic' ? 'bg-purple-500' :
                'bg-blue-500'
              } flex items-center justify-center`}>
                <Award className="w-8 h-8 text-white" />
              </div>
              <h4 className="font-medium text-gray-900 mt-2">{badge.name}</h4>
              <p className="text-sm text-gray-500">{badge.description}</p>
              <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${
                badge.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800' :
                badge.rarity === 'epic' ? 'bg-purple-100 text-purple-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {badge.rarity}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Succès en cours */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Succès en Cours</h3>
        <div className="space-y-4">
          {mockProfile.achievements.map((achievement) => (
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
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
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
          {mockProfile.leaderboard.map((ranking, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-gray-900">{ranking.category}</h4>
                <Crown className={`w-5 h-5 ${
                  ranking.position <= 3 ? 'text-yellow-500' : 'text-gray-400'
                }`} />
              </div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                #{ranking.position}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                <span>{ranking.score} points</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GamificationHub;