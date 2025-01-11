import React from 'react';
import { BarChart2, Clock, Users, Battery, AlertTriangle } from 'lucide-react';
import type { TeamMember } from '../../types';

interface ResourceUtilizationProps {
  members: TeamMember[];
  timeframe: 'week' | 'month' | 'quarter';
}

const ResourceUtilization: React.FC<ResourceUtilizationProps> = ({ members, timeframe }) => {
  const utilizationMetrics = {
    averageUtilization: 78,
    overallocatedMembers: 2,
    underutilizedMembers: 1,
    trends: {
      utilization: '+5%',
      efficiency: '+8%',
      workload: '-3%'
    }
  };

  return (
    <div className="space-y-6">
      {/* Vue d'ensemble */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-6">Utilisation des Ressources</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Battery className="w-5 h-5" />
              <span>Utilisation moyenne</span>
            </div>
            <div className="text-2xl font-bold">{utilizationMetrics.averageUtilization}%</div>
            <div className="text-sm text-green-300">{utilizationMetrics.trends.utilization}</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Surcharge</span>
            </div>
            <div className="text-2xl font-bold">{utilizationMetrics.overallocatedMembers}</div>
            <div className="text-sm text-red-300">membres</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5" />
              <span>Sous-utilisation</span>
            </div>
            <div className="text-2xl font-bold">{utilizationMetrics.underutilizedMembers}</div>
            <div className="text-sm text-yellow-300">membres</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart2 className="w-5 h-5" />
              <span>Efficacité</span>
            </div>
            <div className="text-2xl font-bold">92%</div>
            <div className="text-sm text-green-300">{utilizationMetrics.trends.efficiency}</div>
          </div>
        </div>
      </div>

      {/* Utilisation par membre */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Utilisation par Membre</h3>
        <div className="space-y-6">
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
                    85% utilisé
                  </div>
                  <div className="text-xs text-gray-600">
                    32h / 40h cette semaine
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Capacité utilisée</span>
                    <span className="font-medium">85%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: '85%' }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="bg-white p-2 rounded">
                    <div className="text-gray-600">Projets actifs</div>
                    <div className="font-medium">3</div>
                  </div>
                  <div className="bg-white p-2 rounded">
                    <div className="text-gray-600">Tâches en cours</div>
                    <div className="font-medium">7</div>
                  </div>
                  <div className="bg-white p-2 rounded">
                    <div className="text-gray-600">Heures planifiées</div>
                    <div className="font-medium">32h</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Prévisions et tendances */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Prévisions de Charge</h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            [Graphique de prévision]
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tendances d'Utilisation</h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            [Graphique de tendances]
          </div>
        </div>
      </div>

      {/* Recommandations */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Recommandations d'Optimisation</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: 'Rééquilibrage de charge',
              description: 'Redistribuer 3 tâches de l\'équipe frontend vers l\'équipe backend',
              impact: 'high'
            },
            {
              title: 'Formation requise',
              description: 'Planifier une formation React avancé pour 2 membres',
              impact: 'medium'
            },
            {
              title: 'Recrutement suggéré',
              description: 'Envisager le recrutement d\'un développeur frontend supplémentaire',
              impact: 'medium'
            },
            {
              title: 'Optimisation des processus',
              description: 'Automatiser les tests de régression pour gagner 5h/semaine',
              impact: 'low'
            }
          ].map((recommendation, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  recommendation.impact === 'high' ? 'bg-red-500' :
                  recommendation.impact === 'medium' ? 'bg-yellow-500' :
                  'bg-green-500'
                }`} />
                <div>
                  <h4 className="font-medium text-gray-900">{recommendation.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{recommendation.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResourceUtilization;