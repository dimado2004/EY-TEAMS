import React from 'react';
import { Plus, Target, CheckSquare, Calendar, Trash, CheckCircle } from 'lucide-react';
import type { CareerDevelopment, CareerGoal } from '../../types/career';

interface CareerGoalsProps {
  careerData: CareerDevelopment;
  onOpenGoalModal: (type: 'shortTerm' | 'midTerm' | 'longTerm') => void;
  onRemoveGoal: (type: 'shortTerm' | 'midTerm' | 'longTerm', index: number) => void;
}

const CareerGoals: React.FC<CareerGoalsProps> = ({ 
  careerData, 
  onOpenGoalModal,
  onRemoveGoal
}) => {
  const goalCategories = [
    { 
      id: 'shortTerm', 
      title: 'Objectifs à court terme (3-6 mois)', 
      goals: careerData.goals.shortTerm,
      color: 'green'
    },
    { 
      id: 'midTerm', 
      title: 'Objectifs à moyen terme (6-12 mois)', 
      goals: careerData.goals.midTerm,
      color: 'blue'
    },
    { 
      id: 'longTerm', 
      title: 'Objectifs à long terme (1-3 ans)', 
      goals: careerData.goals.longTerm,
      color: 'purple'
    }
  ];

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    return new Date(timestamp.seconds * 1000).toLocaleDateString();
  };

  return (
    <div className="space-y-8">
      {goalCategories.map((category) => (
        <div key={category.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <div className={`p-4 flex justify-between items-center bg-${category.color}-50 dark:bg-${category.color}-900/20 border-b border-${category.color}-100 dark:border-${category.color}-800`}>
            <h3 className={`font-semibold text-${category.color}-800 dark:text-${category.color}-300 flex items-center gap-2`}>
              <Target className={`w-5 h-5 text-${category.color}-600 dark:text-${category.color}-400`} />
              {category.title}
            </h3>
            <button
              onClick={() => onOpenGoalModal(category.id as any)}
              className={`flex items-center gap-1 px-3 py-1 bg-${category.color}-600 hover:bg-${category.color}-700 text-white rounded-lg text-sm transition-colors`}
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter</span>
            </button>
          </div>
          
          <div className="p-4">
            {category.goals.length === 0 ? (
              <div className="text-center p-6">
                <Target className={`w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-2`} />
                <p className="text-gray-500 dark:text-gray-400">Aucun objectif défini</p>
                <button
                  onClick={() => onOpenGoalModal(category.id as any)}
                  className={`mt-3 text-${category.color}-600 dark:text-${category.color}-400 text-sm font-medium hover:underline`}
                >
                  Définir votre premier objectif
                </button>
              </div>
            ) : (
              <ul className="space-y-3">
                {category.goals.map((goal, index) => (
                  <li 
                    key={index}
                    className={`relative p-3 border dark:border-gray-700 rounded-lg ${
                      goal.completed 
                        ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-200' 
                        : 'bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
                    } transition-colors`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="pt-0.5">
                        <div className={`w-5 h-5 border rounded ${
                          goal.completed 
                            ? `bg-${category.color}-500 border-${category.color}-500 flex items-center justify-center`
                            : 'border-gray-300 dark:border-gray-600'
                        }`}>
                          {goal.completed && <CheckSquare className="w-4 h-4 text-white" />}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${
                          goal.completed 
                            ? 'text-gray-500 dark:text-gray-400 line-through' 
                            : 'text-gray-900 dark:text-white'
                        }`}>
                          {goal.content}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span>Ajouté le {formatDate(goal.createdAt)}</span>
                          </div>
                          {goal.completed && goal.completedAt && (
                            <div className="flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-green-500 dark:text-green-400" />
                              <span>Complété le {formatDate(goal.completedAt)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Bouton de suppression */}
                      <button
                        onClick={() => onRemoveGoal(category.id as any, index)}
                        className="p-1 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 rounded"
                        title="Supprimer"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
      
      {/* Aide et conseils */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-4 text-sm text-blue-800 dark:text-blue-300">
        <h4 className="font-medium mb-2">Conseils pour définir des objectifs efficaces :</h4>
        <ul className="list-disc pl-5 space-y-1">
          <li>Utilisez la méthode SMART : Spécifique, Mesurable, Atteignable, Réaliste et Temporel</li>
          <li>Commencez par des objectifs à court terme pour construire votre confiance</li>
          <li>Alignez vos objectifs à long terme avec votre vision de carrière</li>
          <li>Révisez régulièrement vos objectifs et ajustez-les si nécessaire</li>
        </ul>
      </div>
    </div>
  );
};

export default CareerGoals;