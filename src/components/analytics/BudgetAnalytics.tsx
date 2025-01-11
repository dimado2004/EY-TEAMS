import React from 'react';
import { DollarSign, TrendingUp, PieChart, AlertTriangle } from 'lucide-react';

const BudgetAnalytics: React.FC = () => {
  const budgetMetrics = {
    totalBudget: 150000,
    spent: 85000,
    remaining: 65000,
    projectedOverrun: 12000,
    categories: [
      { name: 'Personnel', amount: 50000, percentage: 58.8 },
      { name: 'Équipement', amount: 15000, percentage: 17.6 },
      { name: 'Logiciels', amount: 12000, percentage: 14.1 },
      { name: 'Formation', amount: 8000, percentage: 9.5 }
    ],
    trends: {
      burnRate: '+2.5%',
      efficiency: '+4%',
      savings: '-1.5%'
    }
  };

  return (
    <div className="space-y-6">
      {/* Vue d'ensemble du budget */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-6">Analyse Budgétaire</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5" />
              <span>Budget total</span>
            </div>
            <div className="text-2xl font-bold">
              {budgetMetrics.totalBudget.toLocaleString()}€
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <PieChart className="w-5 h-5" />
              <span>Dépensé</span>
            </div>
            <div className="text-2xl font-bold">
              {budgetMetrics.spent.toLocaleString()}€
            </div>
            <div className="text-sm text-green-300">
              {((budgetMetrics.spent / budgetMetrics.totalBudget) * 100).toFixed(1)}%
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5" />
              <span>Restant</span>
            </div>
            <div className="text-2xl font-bold">
              {budgetMetrics.remaining.toLocaleString()}€
            </div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Dépassement prévu</span>
            </div>
            <div className="text-2xl font-bold">
              {budgetMetrics.projectedOverrun.toLocaleString()}€
            </div>
          </div>
        </div>
      </div>

      {/* Répartition des dépenses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Répartition par Catégorie
          </h3>
          <div className="space-y-4">
            {budgetMetrics.categories.map((category, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{category.name}</span>
                  <span className="font-medium">
                    {category.amount.toLocaleString()}€
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      index === 0 ? 'bg-blue-600' :
                      index === 1 ? 'bg-green-600' :
                      index === 2 ? 'bg-purple-600' :
                      'bg-yellow-600'
                    }`}
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Tendances Budgétaires
          </h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <div className="text-sm text-gray-600">Taux de consommation</div>
                <div className="text-lg font-medium text-gray-900">
                  {budgetMetrics.trends.burnRate}
                </div>
              </div>
              <TrendingUp className={`w-8 h-8 ${
                parseFloat(budgetMetrics.trends.burnRate) > 0
                  ? 'text-red-500'
                  : 'text-green-500'
              }`} />
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <div className="text-sm text-gray-600">Efficacité budgétaire</div>
                <div className="text-lg font-medium text-gray-900">
                  {budgetMetrics.trends.efficiency}
                </div>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <div className="text-sm text-gray-600">Économies réalisées</div>
                <div className="text-lg font-medium text-gray-900">
                  {budgetMetrics.trends.savings}
                </div>
              </div>
              <TrendingUp className={`w-8 h-8 ${
                parseFloat(budgetMetrics.trends.savings) > 0
                  ? 'text-green-500'
                  : 'text-red-500'
              }`} />
            </div>
          </div>
        </div>
      </div>

      {/* Prévisions et alertes */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Prévisions et Alertes
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: 'Dépassement prévu - Personnel',
              description: 'Risque de dépassement de 8% sur les coûts de personnel d\'ici fin Q2',
              type: 'warning'
            },
            {
              title: 'Économies potentielles',
              description: 'Opportunité d\'économiser 5% sur les licences logicielles',
              type: 'success'
            },
            {
              title: 'Budget formation sous-utilisé',
              description: '45% du budget formation reste inutilisé à mi-année',
              type: 'info'
            },
            {
              title: 'Ajustement recommandé',
              description: 'Revoir la répartition budgétaire pour le prochain trimestre',
              type: 'info'
            }
          ].map((alert, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border ${
                alert.type === 'warning' ? 'border-yellow-200 bg-yellow-50' :
                alert.type === 'success' ? 'border-green-200 bg-green-50' :
                'border-blue-200 bg-blue-50'
              }`}
            >
              <h4 className={`font-medium ${
                alert.type === 'warning' ? 'text-yellow-800' :
                alert.type === 'success' ? 'text-green-800' :
                'text-blue-800'
              }`}>
                {alert.title}
              </h4>
              <p className={`text-sm mt-1 ${
                alert.type === 'warning' ? 'text-yellow-600' :
                alert.type === 'success' ? 'text-green-600' :
                'text-blue-600'
              }`}>
                {alert.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BudgetAnalytics;