import React, { useState } from 'react';
import { Heart, Brain, Battery, Coffee, Sun, BarChart2, TrendingUp } from 'lucide-react';
import type { WellnessSurvey } from '../types';

interface WellnessTrackerProps {
  employeeId: string;
  surveys: WellnessSurvey[];
  onSubmitSurvey: (survey: Omit<WellnessSurvey, 'id' | 'date'>) => void;
}

const WellnessTracker: React.FC<WellnessTrackerProps> = ({
  employeeId,
  surveys,
  onSubmitSurvey
}) => {
  const [currentSurvey, setCurrentSurvey] = useState({
    workloadSatisfaction: 5,
    stressLevel: 5,
    teamSatisfaction: 5,
    workLifeBalance: 5,
    motivation: 5,
    comments: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSurvey({
      employeeId,
      responses: currentSurvey,
      comments: currentSurvey.comments
    });
  };

  const getWellnessScore = (surveys: WellnessSurvey[]) => {
    if (surveys.length === 0) return 0;
    const latestSurvey = surveys[surveys.length - 1];
    const scores = Object.values(latestSurvey.responses);
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Score de bien-être */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Score de Bien-être</h2>
            <p className="text-purple-200">Évaluation hebdomadaire de votre bien-être</p>
          </div>
          <div className="text-4xl font-bold">
            {getWellnessScore(surveys)}/10
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-5 h-5" />
              <span>Stress</span>
            </div>
            <div className="text-2xl font-bold">
              {surveys[surveys.length - 1]?.responses.stressLevel || 0}/10
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Battery className="w-5 h-5" />
              <span>Énergie</span>
            </div>
            <div className="text-2xl font-bold">
              {surveys[surveys.length - 1]?.responses.motivation || 0}/10
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Coffee className="w-5 h-5" />
              <span>Équilibre</span>
            </div>
            <div className="text-2xl font-bold">
              {surveys[surveys.length - 1]?.responses.workLifeBalance || 0}/10
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Sun className="w-5 h-5" />
              <span>Satisfaction</span>
            </div>
            <div className="text-2xl font-bold">
              {surveys[surveys.length - 1]?.responses.teamSatisfaction || 0}/10
            </div>
          </div>
        </div>
      </div>

      {/* Formulaire de sondage */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Sondage Hebdomadaire</h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          {Object.entries(currentSurvey).map(([key, value]) => {
            if (key === 'comments') return null;
            return (
              <div key={key} className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  {key.split(/(?=[A-Z])/).join(' ')}
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={value}
                  onChange={(e) => setCurrentSurvey({
                    ...currentSurvey,
                    [key]: parseInt(e.target.value)
                  })}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>1</span>
                  <span>{value}</span>
                  <span>10</span>
                </div>
              </div>
            );
          })}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Commentaires additionnels
            </label>
            <textarea
              value={currentSurvey.comments}
              onChange={(e) => setCurrentSurvey({
                ...currentSurvey,
                comments: e.target.value
              })}
              rows={4}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Partagez vos pensées..."
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Soumettre le sondage
          </button>
        </form>
      </div>

      {/* Tendances */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Tendances</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Évolution du bien-être
            </h4>
            <div className="h-48 bg-gray-50 rounded-lg flex items-center justify-center">
              [Graphique d'évolution]
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-blue-600" />
              Comparaison avec l'équipe
            </h4>
            <div className="h-48 bg-gray-50 rounded-lg flex items-center justify-center">
              [Graphique comparatif]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WellnessTracker;