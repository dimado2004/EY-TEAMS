import React from 'react';
import { Brain, TrendingUp, AlertTriangle, Lightbulb, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import type { AIInsight } from '../types';

interface AIAnalyticsProps {
  insights: AIInsight[];
}

const AIAnalytics: React.FC<AIAnalyticsProps> = ({ insights }) => {
  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'risk':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'opportunity':
        return <Lightbulb className="w-5 h-5 text-yellow-500" />;
      case 'trend':
        return <TrendingUp className="w-5 h-5 text-blue-500" />;
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <ArrowUp className="w-4 h-4 text-green-500" />;
      case 'down':
        return <ArrowDown className="w-4 h-4 text-red-500" />;
      case 'stable':
        return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Brain className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Analyse Prédictive IA</h2>
            <p className="text-blue-200">
              Insights et recommandations basés sur l'analyse des données
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Risques Identifiés</div>
            <div className="text-3xl font-bold">
              {insights.filter(i => i.type === 'risk').length}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Opportunités</div>
            <div className="text-3xl font-bold">
              {insights.filter(i => i.type === 'opportunity').length}
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Tendances</div>
            <div className="text-3xl font-bold">
              {insights.filter(i => i.type === 'trend').length}
            </div>
          </div>
        </div>
      </div>

      {/* Liste des insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((insight) => (
          <div key={insight.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                {getInsightIcon(insight.type)}
                <div>
                  <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                  <p className="text-sm text-gray-600">{insight.category}</p>
                </div>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs ${
                insight.impact === 'high' ? 'bg-red-100 text-red-800' :
                insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }`}>
                {insight.impact} impact
              </span>
            </div>

            <p className="text-gray-700 mb-4">{insight.description}</p>

            {/* Métriques */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              {insight.metrics.map((metric, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">{metric.name}</span>
                    {getTrendIcon(metric.trend)}
                  </div>
                  <div className="text-lg font-semibold">{metric.value}%</div>
                </div>
              ))}
            </div>

            {/* Recommandations */}
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Recommandations</h4>
              <div className="space-y-2">
                {insight.recommendations.map((rec, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900">{rec.action}</span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        rec.difficulty === 'hard' ? 'bg-red-100 text-red-800' :
                        rec.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {rec.difficulty}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{rec.benefit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AIAnalytics;