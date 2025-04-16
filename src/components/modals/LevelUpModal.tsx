import React from 'react';
import { Trophy, Star, Award, Gift, X, Shield } from 'lucide-react';
import { GamificationLevel } from '../../types/gamification';

interface LevelUpModalProps {
  onClose: () => void;
  previousLevel: number;
  newLevel: number;
  newTitle: string;
  levelInfo: GamificationLevel;
  receivedBadge: {
    name: string;
    rarity: string;
    description: string;
  } | null;
}

const LevelUpModal: React.FC<LevelUpModalProps> = ({
  onClose,
  previousLevel,
  newLevel,
  newTitle,
  levelInfo,
  receivedBadge
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md overflow-hidden">
        {/* Header with animation */}
        <div className="relative bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-700 dark:to-purple-700 p-6 text-white">
          {/* Confetti effect */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute bg-white/30 rounded-full animate-float"
                style={{
                  width: `${Math.random() * 10 + 5}px`,
                  height: `${Math.random() * 10 + 5}px`,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  animationDuration: `${Math.random() * 3 + 2}s`,
                  animationDelay: `-${Math.random() * 2}s`
                }}
              />
            ))}
          </div>
          
          {/* Content */}
          <div className="relative z-10">
            <button
              onClick={onClose}
              className="absolute right-0 top-0 p-2 text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center">
                <Trophy className="h-8 w-8 text-yellow-300" />
              </div>
            </div>
            
            <h2 className="text-xl font-bold text-center mb-1">Niveau supérieur !</h2>
            <div className="flex items-center justify-center gap-1 text-center text-white/80">
              <span className="line-through">{previousLevel}</span>
              <span className="mx-2">→</span>
              <span className="text-lg font-bold text-white">{newLevel}</span>
            </div>
            
            <div className="text-center mt-3 bg-white/10 rounded-lg p-2">
              <div className="text-white font-bold text-lg">{newTitle}</div>
            </div>
          </div>
        </div>
        
        {/* Content sections */}
        <div className="p-6 space-y-6">
          {/* Benefits */}
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Gift className="w-5 h-5 text-indigo-500" />
              Avantages débloqués
            </h3>
            <ul className="space-y-2 ml-6 list-disc text-gray-600 dark:text-gray-300">
              {levelInfo.benefits.map((benefit, index) => (
                <li key={index}>{benefit}</li>
              ))}
            </ul>
          </div>
          
          {/* Badge if received */}
          {receivedBadge && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-4 rounded-lg border border-indigo-100 dark:border-indigo-800/50">
              <h3 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-500" />
                Badge débloqué
              </h3>
              
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full ${
                  receivedBadge.rarity === 'legendary' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                  receivedBadge.rarity === 'epic' ? 'bg-gradient-to-r from-purple-400 to-purple-600' :
                  receivedBadge.rarity === 'rare' ? 'bg-gradient-to-r from-blue-400 to-blue-600' :
                  'bg-gradient-to-r from-gray-400 to-gray-600'
                } flex items-center justify-center`}>
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {receivedBadge.name}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {receivedBadge.description}
                  </div>
                </div>
              </div>
            </div>
          )}
        
          {/* Next level preview */}
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Prochain niveau
            </h3>
            
            <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center text-gray-700 dark:text-gray-300">
                    {newLevel + 1}
                  </div>
                  <div className="text-gray-700 dark:text-gray-300">
                    {levelInfo.level < 50 ? GAMIFICATION_LEVELS.find(l => l.level === newLevel + 1)?.title || "" : "Niveau maximal atteint"}
                  </div>
                </div>
                
                {levelInfo.level < 50 && (
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {GAMIFICATION_LEVELS.find(l => l.level === newLevel + 1)?.minPoints.toLocaleString() || 0} XP requis
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Footer */}
          <div>
            <button 
              onClick={onClose}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-700 dark:to-purple-700 text-white py-2 px-4 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-colors"
            >
              Continuer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Import for accessing level data
import { GAMIFICATION_LEVELS } from '../../types/gamification';

export default LevelUpModal;