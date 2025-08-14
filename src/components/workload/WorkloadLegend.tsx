import React, { useState } from 'react';
import { AlertTriangle, Clock, CheckCircle, ChevronDown, ChevronRight } from 'lucide-react';

const WorkloadLegend: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const workloadLevels = [
    {
      range: '90-100%',
      label: 'Critique',
      color: 'bg-red-700',
      textColor: 'text-red-700 dark:text-red-300',
      icon: AlertTriangle,
      description: 'Charge excessive, risque de burnout'
    },
    {
      range: '80-89%',
      label: 'Surchargé',
      color: 'bg-red-500',
      textColor: 'text-red-600 dark:text-red-400',
      icon: AlertTriangle,
      description: 'Charge élevée, nécessite attention'
    },
    {
      range: '70-79%',
      label: 'Très chargé',
      color: 'bg-orange-500',
      textColor: 'text-orange-600 dark:text-orange-400',
      icon: Clock,
      description: 'Charge importante mais gérable'
    },
    {
      range: '60-69%',
      label: 'Chargé',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600 dark:text-yellow-400',
      icon: Clock,
      description: 'Charge équilibrée'
    },
    {
      range: '40-59%',
      label: 'Optimal',
      color: 'bg-green-500',
      textColor: 'text-green-600 dark:text-green-400',
      icon: CheckCircle,
      description: 'Charge idéale'
    },
    {
      range: '20-39%',
      label: 'Sous-utilisé',
      color: 'bg-blue-500',
      textColor: 'text-blue-600 dark:text-blue-400',
      icon: Clock,
      description: 'Capacité disponible'
    },
    {
      range: '0-19%',
      label: 'Très sous-utilisé',
      color: 'bg-gray-400',
      textColor: 'text-gray-600 dark:text-gray-400',
      icon: Clock,
      description: 'Capacité largement disponible'
    }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
      >
        {isExpanded ? (
          <ChevronDown className="w-4 h-4" />
        ) : (
          <ChevronRight className="w-4 h-4" />
        )}
        Légende - Niveaux de charge de travail
      </button>
      
      {isExpanded && (
        <>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {workloadLevels.map((level, index) => {
          const Icon = level.icon;
          return (
            <div
              key={index}
              className="flex items-center gap-2 p-2 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div className={`w-3 h-3 rounded-full ${level.color}`}></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <Icon className="w-3 h-3 text-gray-400" />
                  <span className={`text-xs font-medium ${level.textColor}`}>
                    {level.label}
                  </span>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {level.range}
                </div>
              </div>
            </div>
          );
        })}
                </div>
          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <p className="text-xs text-blue-800 dark:text-blue-200">
              <strong>Note :</strong> La charge de travail est calculée en fonction du nombre de tâches, 
              de leur priorité, des échéances et du temps estimé. Les recommandations sont générées 
              automatiquement pour optimiser la répartition de la charge.
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default WorkloadLegend;
