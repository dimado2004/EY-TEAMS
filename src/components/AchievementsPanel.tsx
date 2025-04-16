import React, { useState } from 'react';
import { Trophy, Star, Target, Zap, Award, Clock, Brain } from 'lucide-react';
import type { TeamMember } from '../types';
import { useAchievements } from '../hooks/useAchievements';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';

interface AchievementsPanelProps {
  member: TeamMember;
}

const AchievementsPanel: React.FC<AchievementsPanelProps> = ({ member }) => {
  const { 
    badges, 
    stats, 
    recentAchievements,
    levelProgress, 
    loading, 
    error 
  } = useAchievements(member.id);

  if (loading) {
    return <LoadingState message="Chargement des réalisations..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={() => {}} />;
  }

  return (
    <div className="space-y-6">
      {/* Vue d'ensemble */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-6">
          <Trophy className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Niveau {member.level || 1}</h2>
            <p className="text-purple-200">
              {member.points || 0} points d'expérience
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5" />
              <span>Badges</span>
            </div>
            <div className="text-2xl font-bold">{badges?.length || 0}</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5" />
              <span>Série actuelle</span>
            </div>
            <div className="text-2xl font-bold">
              {member.streak?.current || 0} jours 🔥
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-5 h-5" />
              <span>Progression</span>
            </div>
            <div className="text-2xl font-bold">
              {levelProgress ? `${levelProgress.progress.toFixed(0)}%` : "0%"}
            </div>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Statistiques</h3>
        <div className="space-y-4">
          {stats && (
            <>
              {/* Complétion des tâches */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Complétion des tâches</span>
                  <span className="font-medium">{stats.taskCompletion.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{ width: `${stats.taskCompletion}%` }}
                  />
                </div>
              </div>

              {/* Score de feedback */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Score de feedback</span>
                  <span className="font-medium">{stats.feedbackScore.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${stats.feedbackScore}%` }}
                  />
                </div>
              </div>

              {/* Contribution d'équipe */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Contribution d'équipe</span>
                  <span className="font-medium">{stats.teamContribution.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full transition-all"
                    style={{ width: `${stats.teamContribution}%` }}
                  />
                </div>
              </div>

              {/* Score d'innovation */}
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Score d'innovation</span>
                  <span className="font-medium">{stats.innovationScore.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-yellow-600 h-2 rounded-full transition-all"
                    style={{ width: `${stats.innovationScore}%` }}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Badges</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {badges.length > 0 ? (
            badges.map((badge, index) => (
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
                <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${
                  badge.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800' :
                  badge.rarity === 'epic' ? 'bg-purple-100 text-purple-800' :
                  badge.rarity === 'rare' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {badge.rarity || 'common'}
                </span>
                {badge.awardedAt && (
                  <p className="text-xs text-gray-500 mt-1">
                    Obtenu le {new Date(badge.awardedAt.seconds * 1000).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))
          ) : (
            <div className="col-span-4 text-center py-12 text-gray-500">
              <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p>Aucun badge n'a encore été obtenu</p>
            </div>
          )}
        </div>
      </div>

      {/* Progression actuelle */}
      {levelProgress && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Progression vers le niveau suivant</h3>
          <div className="space-y-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">Niveau {levelProgress.currentLevel}</span>
              <span className="text-gray-600">Niveau {levelProgress.nextLevel}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-indigo-600 h-2.5 rounded-full"
                style={{ width: `${levelProgress.progress}%` }}
              />
            </div>
            <div className="text-center text-sm font-medium text-gray-700">
              {levelProgress.pointsNeeded.toLocaleString()} points nécessaires pour le niveau suivant
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AchievementsPanel;