import React from 'react';
import { TrendingUp } from 'lucide-react';

interface BudgetROIAnalysisProps {
  roi: {
    total: number;
    byProject: {
      name: string;
      roi: number;
    }[];
  };
}

const BudgetROIAnalysis: React.FC<BudgetROIAnalysisProps> = ({ roi }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-green-600" />
        Retour sur Investissement (ROI)
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-2">ROI Global</div>
            <div className="text-3xl font-bold text-gray-900">
              {roi.total.toFixed(1)}%
            </div>
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    roi.total > 20 ? 'bg-green-500' :
                    roi.total > 0 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, roi.total))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
        <div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600 mb-2">Top Projets par ROI</div>
            <div className="space-y-2">
              {roi.byProject
                .sort((a, b) => b.roi - a.roi)
                .slice(0, 3)
                .map(project => (
                  <div key={project.name} className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">{project.name}</span>
                    <span className={`text-sm font-medium ${
                      project.roi > 20 ? 'text-green-600' :
                      project.roi > 0 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {project.roi.toFixed(1)}%
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetROIAnalysis;