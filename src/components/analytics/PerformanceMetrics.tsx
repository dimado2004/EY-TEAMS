import React from 'react';
import { BarChart2, TrendingUp, Users, Award, Target } from 'lucide-react';
import type { TeamMember } from '../../types';

interface PerformanceMetricsProps {
  member: TeamMember;
  timeframe: 'week' | 'month' | 'quarter';
}

const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ member, timeframe }) => {
  const metrics = {
    productivity: 87,
    quality: 92,
    collaboration: 95,
    innovation: 88,
    trends: {
      tasks: '+12%',
      efficiency: '+8%',
      teamwork: '+15%'
    }
  };

  return (
    <div className="space-y-6">
      {/* Vue d'ensemble */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-blue-600" />
            <span className="text-gray-600">Productivité</span>
          </div>
          <div className="text-2xl font-bold">{metrics.productivity}%</div>
          <div className="text-sm text-green-600 mt-1">{metrics.trends.tasks}</div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-5 h-5 text-purple-600" />
            <span className="text-gray-600">Qualité</span>
          </div>
          <div className="text-2xl font-bold">{metrics.quality}%</div>
          <div className="text-sm text-green-600 mt-1">{metrics.trends.efficiency}</div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-green-600" />
            <span className="text-gray-600">Collaboration</span>
          </div>
          <div className="text-2xl font-bold">{metrics.collaboration}%</div>
          <div className="text-sm text-green-600 mt-1">{metrics.trends.teamwork}</div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <BarChart2 className="w-5 h-5 text-yellow-600" />
            <span className="text-gray-600">Innovation</span>
          </div>
          <div className="text-2xl font-bold">{metrics.innovation}%</div>
          <div className="text-sm text-green-600 mt-1">+10%</div>
        </div>
      </div>

      {/* Graphiques détaillés */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Évolution des performances
          </h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            [Graphique d'évolution]
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-blue-600" />
            Répartition des activités
          </h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            [Graphique de répartition]
          </div>
        </div>
      </div>

      {/* Indicateurs détaillés */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Indicateurs détaillés</h3>
        <div className="space-y-4">
          {[
            { label: 'Tâches complétées', value: 24, total: 30 },
            { label: 'Délais respectés', value: 18, total: 20 },
            { label: 'Contributions', value: 45, total: 50 },
            { label: 'Objectifs atteints', value: 8, total: 10 }
          ].map((metric, index) => (
            <div key={index}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">{metric.label}</span>
                <span className="font-medium">
                  {metric.value}/{metric.total}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${(metric.value / metric.total) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PerformanceMetrics;