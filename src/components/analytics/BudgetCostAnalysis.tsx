import React from 'react';
import { Receipt } from 'lucide-react';

interface BudgetCostAnalysisProps {
  costs: {
    fixed: number;
    variable: number;
    ratio: {
      fixed: number;
      variable: number;
    };
  };
  averageCostPerMember: number;
  totalAllocated: number;
  teamSize: number;
}

const BudgetCostAnalysis: React.FC<BudgetCostAnalysisProps> = ({
  costs,
  averageCostPerMember,
  totalAllocated,
  teamSize
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
        <Receipt className="w-5 h-5 text-purple-600" />
        Analyse des Coûts
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-4">Répartition des Coûts</h4>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Coûts Fixes</span>
                  <span className="font-medium">{costs.ratio.fixed.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 bg-blue-500 rounded-full"
                    style={{ width: `${costs.ratio.fixed}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Coûts Variables</span>
                  <span className="font-medium">{costs.ratio.variable.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 bg-purple-500 rounded-full"
                    style={{ width: `${costs.ratio.variable}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-sm text-gray-600">Total Fixe</div>
                <div className="font-medium text-gray-900">
                  {costs.fixed.toLocaleString()}€
                </div>
              </div>
              <div className="text-center p-3 bg-white rounded-lg">
                <div className="text-sm text-gray-600">Total Variable</div>
                <div className="font-medium text-gray-900">
                  {costs.variable.toLocaleString()}€
                </div>
              </div>
            </div>
          </div>
        </div>
        <div>
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-4">Coût par Membre</h4>
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {averageCostPerMember.toLocaleString()}€
            </div>
            <p className="text-sm text-gray-600">
              Coût moyen par membre d'équipe sur l'ensemble des projets
            </p>
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Efficacité budgétaire</span>
                <span className={`font-medium ${
                  averageCostPerMember < totalAllocated / teamSize
                    ? 'text-green-600'
                    : 'text-red-600'
                }`}>
                  {((totalAllocated / teamSize - averageCostPerMember) / 
                    (totalAllocated / teamSize) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    averageCostPerMember < totalAllocated / teamSize
                      ? 'bg-green-500'
                      : 'bg-red-500'
                  }`}
                  style={{ 
                    width: `${Math.min(100, (averageCostPerMember / 
                           (totalAllocated / teamSize)) * 100)}%` 
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetCostAnalysis;