import React from 'react';
import { Users, TrendingUp, Target, Award } from 'lucide-react';
import type { TeamMember } from '../../types';

interface TeamAnalyticsProps {
  members: TeamMember[];
  timeframe: 'week' | 'month' | 'quarter';
}

const TeamAnalytics: React.FC<TeamAnalyticsProps> = ({ members, timeframe }) => {
  const teamMetrics = {
    overallPerformance: 88,
    engagement: 92,
    satisfaction: 85,
    trends: {
      performance: '+8%',
      collaboration: '+12%',
      productivity: '+15%'
    }
  };

  return (
    <div className="space-y-6">
      {/* Métriques globales */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-6">Performance de l'équipe</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5" />
              <span>Performance</span>
            </div>
            <div className="text-2xl font-bold">{teamMetrics.overallPerformance}%</div>
            <div className="text-sm text-green-300">{teamMetrics.trends.performance}</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5" />
              <span>Engagement</span>
            </div>
            <div className="text-2xl font-bold">{teamMetrics.engagement}%</div>
            <div className="text-sm text-green-300">{teamMetrics.trends.collaboration}</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5" />
              <span>Satisfaction</span>
            </div>
            <div className="text-2xl font-bold">{teamMetrics.satisfaction}%</div>
            <div className="text-sm text-green-300">{teamMetrics.trends.productivity}</div>
          </div>
        </div>
      </div>

      {/* Performance individuelle */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance individuelle</h3>
        <div className="space-y-4">
          {members.map((member) => (
            <div key={member.id} className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900">{member.name}</h4>
                    <p className="text-sm text-gray-600">{member.role}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    Niveau {member.level}
                  </div>
                  <div className="text-sm text-gray-600">
                    {member.points} points
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Productivité</div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: '85%' }}
                    />
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600 mb-1">Qualité</div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: '92%' }}
                    />
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-600 mb-1">Collaboration</div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{ width: '78%' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tendances */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Évolution de la performance
          </h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            [Graphique d'évolution]
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Répartition des compétences
          </h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            [Graphique de répartition]
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamAnalytics;