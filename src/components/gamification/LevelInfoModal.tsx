import React from 'react';
import { X, Trophy, Star, Award, ChevronUp, ChevronDown } from 'lucide-react';
import type { GamificationLevel } from '../../types/gamification';

interface LevelInfoModalProps {
  onClose: () => void;
  levels: GamificationLevel[];
  currentLevel: number;
}

const LevelInfoModal: React.FC<LevelInfoModalProps> = ({ onClose, levels, currentLevel }) => {
  const [expandedLevel, setExpandedLevel] = React.useState<number | null>(currentLevel);
  const [visibleLevelsCount, setVisibleLevelsCount] = React.useState(10);

  // Sort levels in descending order (highest level first)
  const sortedLevels = [...levels].sort((a, b) => b.level - a.level);
  
  const visibleLevels = sortedLevels.slice(0, visibleLevelsCount);
  const hasMoreLevels = visibleLevelsCount < sortedLevels.length;

  const loadMoreLevels = () => {
    setVisibleLevelsCount(prev => Math.min(prev + 10, sortedLevels.length));
  };

  const getLevelProgress = (level: GamificationLevel) => {
    return level.level === currentLevel ? 
      (level.maxPoints === Infinity ? 0 : 
      ((currentLevel - level.minPoints) / (level.maxPoints - level.minPoints)) * 100) : 0;
  };

  return (
    <div className="fixed inset-0 bg-black/70 dark:bg-black/80 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-800 dark:to-indigo-800 p-6 text-white">
          <button
            onClick={onClose}
            className="absolute right-5 top-5 text-white/80 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-4">
            <Trophy className="w-10 h-10 text-yellow-300" />
            <div>
              <h2 className="text-2xl font-bold">Système de Niveaux</h2>
              <p className="text-purple-200 dark:text-purple-300">Détails complets et progression</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <p className="text-gray-600 dark:text-gray-300">
              À mesure que vous gagnez des points XP en accomplissant des tâches, en soumettant des feedbacks, et en participant à d'autres activités, vous progressez à travers différents niveaux qui débloquent de nouveaux avantages et fonctionnalités.
            </p>
            
            <div className="mt-4 p-4 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg border border-indigo-100 dark:border-indigo-800">
              <h3 className="text-lg font-medium text-indigo-900 dark:text-indigo-300 mb-2">Votre niveau actuel</h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {currentLevel}
                </div>
                <div className="flex-1">
                  <div className="text-indigo-900 dark:text-indigo-300 font-medium">
                    {levels.find(l => l.level === currentLevel)?.title || 'Bénéficiaire'}
                  </div>
                  <div className="mt-1 h-2 bg-indigo-100 dark:bg-indigo-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500" 
                      style={{ width: `${getLevelProgress(levels.find(l => l.level === currentLevel) || levels[0])}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {visibleLevels.map(level => (
              <div 
                key={level.level} 
                className={`border dark:border-gray-700 rounded-lg overflow-hidden ${
                  level.level === currentLevel 
                    ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800' 
                    : 'bg-white dark:bg-gray-800'
                }`}
              >
                <div 
                  className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  onClick={() => setExpandedLevel(expandedLevel === level.level ? null : level.level)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      level.level === currentLevel 
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white' 
                        : level.level > currentLevel
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500'
                        : 'bg-gradient-to-r from-green-600 to-teal-600 text-white'
                    }`}>
                      {level.level}
                    </div>
                    <div>
                      <div className={`font-medium ${
                        level.level === currentLevel 
                          ? 'text-indigo-700 dark:text-indigo-400' 
                          : level.level > currentLevel
                          ? 'text-gray-400 dark:text-gray-500'
                          : 'text-gray-900 dark:text-white'
                      }`}>
                        {level.title}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {level.minPoints.toLocaleString()} XP
                        {level.maxPoints !== Infinity ? ` - ${level.maxPoints.toLocaleString()} XP` : ''}
                      </div>
                    </div>
                  </div>
                  
                  {expandedLevel === level.level ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>

                {expandedLevel === level.level && (
                  <div className="px-4 pt-0 pb-4 border-t border-gray-100 dark:border-gray-700">
                    <div className="mt-4">
                      <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2 mb-3">
                        <Award className="w-4 h-4 text-yellow-500" />
                        Avantages du niveau
                      </h4>
                      <ul className="space-y-2 pl-6 list-disc text-gray-600 dark:text-gray-300">
                        {level.benefits.map((benefit, i) => (
                          <li key={i}>{benefit}</li>
                        ))}
                      </ul>
                    </div>
                    
                    {level.level !== 1 && (
                      <div className="mt-4 flex gap-2 items-center text-gray-500 dark:text-gray-400 text-sm">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span>
                          {level.level > currentLevel 
                            ? `Il vous manque ${level.minPoints - levels.find(l => l.level === currentLevel)!.minPoints} XP pour atteindre ce niveau`
                            : 'Niveau atteint !'}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {hasMoreLevels && (
            <div className="mt-4 text-center">
              <button 
                onClick={loadMoreLevels}
                className="px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-800/50"
              >
                Charger plus de niveaux
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LevelInfoModal;