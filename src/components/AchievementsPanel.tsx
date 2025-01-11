import React from 'react';
import { Trophy, Star, Target, Zap, Award } from 'lucide-react';
import type { Achievement, TeamMember } from '../types';

interface AchievementsPanelProps {
  member: TeamMember;
}

const mockAchievements: Achievement[] = [
  {
    id: '1',
    title: 'Sprint Champion',
    description: 'Complétez toutes vos tâches du sprint avant la deadline',
    progress: 8,
    total: 10,
    reward: {
      type: 'points',
      value: 500
    },
    completed: false,
    category: 'weekly'
  },
  {
    id: '2',
    title: 'Innovateur',
    description: 'Proposez 5 nouvelles idées d\'amélioration',
    progress: 3,
    total: 5,
    reward: {
      type: 'badge',
      value: 'innovation_master'
    },
    completed: false,
    category: 'monthly'
  },
  {
    id: '3',
    title: 'Mentor',
    description: 'Aidez 3 collègues à atteindre leurs objectifs',
    progress: 2,
    total: 3,
    reward: {
      type: 'points',
      value: 300
    },
    completed: false,
    category: 'weekly'
  }
];

const AchievementsPanel: React.FC<AchievementsPanelProps> = ({ member }) => {
  const achievements = member.achievements || mockAchievements;
  const levelProgress = (member.totalXP || 0) / (member.nextLevelXP || 1000) * 100;

  return (
    <div className="space-y-6">
      {/* Niveau et Progression */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8" />
            <div>
              <h3 className="text-xl font-bold">Niveau {member.level}</h3>
              <p className="text-purple-200">
                {member.totalXP} / {member.nextLevelXP} XP
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-purple-200">Série actuelle</p>
            <p className="text-2xl font-bold">{member.currentStreak} jours 🔥</p>
          </div>
        </div>
        <div className="w-full bg-white/20 rounded-full h-2">
          <div
            className="bg-white h-2 rounded-full transition-all duration-500"
            style={{ width: `${levelProgress}%` }}
          />
        </div>
      </div>

      {/* Objectifs en Cours */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-600" />
          Objectifs en Cours
        </h3>
        <div className="space-y-4">
          {achievements.filter(a => !a.completed).map((achievement) => (
            <div key={achievement.id} className="border border-gray-100 rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                  <p className="text-sm text-gray-600">{achievement.description}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  achievement.category === 'daily' ? 'bg-green-100 text-green-800' :
                  achievement.category === 'weekly' ? 'bg-blue-100 text-blue-800' :
                  achievement.category === 'monthly' ? 'bg-purple-100 text-purple-800' :
                  'bg-yellow-100 text-yellow-800'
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

      {/* Badges Récents */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-blue-600" />
          Badges Récents
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {member.badges?.map((badge, index) => (
            <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-yellow-100 flex items-center justify-center">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
              <h4 className="font-medium text-gray-900">{badge}</h4>
              <p className="text-xs text-gray-500 mt-1">Récemment obtenu</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AchievementsPanel;