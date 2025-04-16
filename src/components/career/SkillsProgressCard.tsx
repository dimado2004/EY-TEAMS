import React, { useState } from 'react';
import { Award, Plus, Star, Trash, Edit2, BarChart2 } from 'lucide-react';
import type { Skill } from '../../types/career';

interface SkillsProgressCardProps {
  skills: {
    current: string[];
    desired: Skill[];
  };
  onAddSkill: () => void;
  onRemoveSkill: (skillName: string) => void;
}

const SkillsProgressCard: React.FC<SkillsProgressCardProps> = ({ 
  skills, 
  onAddSkill,
  onRemoveSkill
}) => {
  const [showCompleted, setShowCompleted] = useState(true);
  
  const inProgressSkills = skills.desired.filter(skill => skill.progress < 100);
  const completedSkills = skills.desired.filter(skill => skill.progress >= 100);
  
  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    return new Date(timestamp.seconds * 1000).toLocaleDateString();
  };
  
  // Détermine le niveau d'expertise basé sur un niveau (1-5)
  const getExpertiseLevel = (level: number) => {
    switch (level) {
      case 1: return 'Débutant';
      case 2: return 'Novice';
      case 3: return 'Intermédiaire';
      case 4: return 'Avancé';
      case 5: return 'Expert';
      default: return 'N/A';
    }
  };
  
  // Détermine la couleur basée sur le niveau (1-5)
  const getLevelColor = (level: number) => {
    switch (level) {
      case 1: return 'text-gray-600 dark:text-gray-400';
      case 2: return 'text-blue-600 dark:text-blue-400';
      case 3: return 'text-green-600 dark:text-green-400';
      case 4: return 'text-purple-600 dark:text-purple-400';
      case 5: return 'text-yellow-600 dark:text-yellow-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Compétences en progression */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Compétences en développement
          </h3>
          <button
            onClick={onAddSkill}
            className="flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter</span>
          </button>
        </div>
        
        <div className="p-4">
          {inProgressSkills.length === 0 ? (
            <div className="text-center py-8">
              <Award className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">Aucune compétence en développement</p>
              <button
                onClick={onAddSkill}
                className="mt-3 text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline"
              >
                Ajouter votre première compétence
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {inProgressSkills.map((skill) => (
                <div 
                  key={skill.name}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                        {skill.name}
                      </h4>
                      <div className="flex items-center gap-3 mt-1 text-sm">
                        <div className="flex items-center">
                          <span className="text-gray-500 dark:text-gray-400 mr-1">Niveau actuel:</span>
                          <span className={`font-medium ${getLevelColor(skill.currentLevel)}`}>
                            {getExpertiseLevel(skill.currentLevel)} ({skill.currentLevel})
                          </span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-gray-500 dark:text-gray-400 mr-1">Objectif:</span>
                          <span className={`font-medium ${getLevelColor(skill.targetLevel)}`}>
                            {getExpertiseLevel(skill.targetLevel)} ({skill.targetLevel})
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onRemoveSkill(skill.name)}
                        className="p-1 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 rounded"
                        title="Supprimer"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-gray-500 dark:text-gray-400">Progression</span>
                      <span className="font-medium text-gray-900 dark:text-white">{skill.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-blue-600 dark:bg-blue-500"
                        style={{ width: `${skill.progress}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    Ajoutée le {formatDate(skill.addedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Compétences maîtrisées */}
      {completedSkills.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500 dark:text-yellow-400" />
              Compétences maîtrisées
            </h3>
            <button
              onClick={() => setShowCompleted(!showCompleted)}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              {showCompleted ? 'Masquer' : 'Afficher'}
            </button>
          </div>
          
          {showCompleted && (
            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedSkills.map((skill) => (
                  <div 
                    key={skill.name}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-green-50 dark:bg-green-900/10"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {skill.name}
                      </h4>
                      <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-full text-xs">
                        Maîtrisé
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <span className="text-gray-500 dark:text-gray-400">Niveau:</span>
                      <span className={`font-medium ${getLevelColor(skill.targetLevel)}`}>
                        {getExpertiseLevel(skill.targetLevel)} ({skill.targetLevel})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Compétences actuelles */}
      {skills.current && skills.current.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              Compétences actuelles
            </h3>
          </div>
          
          <div className="p-4">
            <div className="flex flex-wrap gap-2">
              {skills.current.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillsProgressCard;