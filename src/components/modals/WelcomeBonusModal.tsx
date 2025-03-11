import React from 'react';
import { Trophy, Star, Gift, X } from 'lucide-react';
import { GAMIFICATION_LEVELS } from '../../types/gamification';

interface WelcomeBonusModalProps {
  onClose: () => void;
  points: number;
  level: number;
}

const WelcomeBonusModal: React.FC<WelcomeBonusModalProps> = ({
  onClose,
  points,
  level
}) => {
  const currentLevel = GAMIFICATION_LEVELS.find(l => l.level === level);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
        <div className="relative">
          {/* Effet de particules */}
          <div className="absolute inset-0 overflow-hidden rounded-t-lg">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-purple-500/20 animate-pulse" />
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute bg-white/30 rounded-full animate-float"
                style={{
                  width: Math.random() * 4 + 'px',
                  height: Math.random() * 4 + 'px',
                  top: Math.random() * 100 + '%',
                  left: Math.random() * 100 + '%',
                  animationDuration: Math.random() * 3 + 2 + 's',
                  animationDelay: `-${Math.random() * 2}s`
                }}
              />
            ))}
          </div>

          {/* En-tête */}
          <div className="relative p-6 text-center">
            <button
              onClick={onClose}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center mb-4">
              <div className="relative">
                <div className="absolute inset-0 bg-yellow-500/20 rounded-full blur-xl animate-pulse" />
                <Trophy className="w-16 h-16 text-yellow-500 relative z-10" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Bienvenue dans l'aventure !
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Pour célébrer votre arrivée, vous recevez un bonus de bienvenue
            </p>
          </div>
        </div>

        {/* Contenu */}
        <div className="p-6 space-y-6">
          <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Star className="w-6 h-6 text-yellow-500" />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">Points bonus</div>
                <div className="text-2xl font-bold text-yellow-500">+{points} XP</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Gift className="w-6 h-6 text-purple-500" />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">Niveau actuel</div>
                <div className="text-lg font-medium text-purple-500">
                  {currentLevel?.title} (Niveau {level})
                </div>
              </div>
            </div>
          </div>

          {currentLevel && (
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                Avantages débloqués :
              </h3>
              <ul className="space-y-2">
                {currentLevel.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Pied de modal */}
        <div className="p-6 bg-gray-50 dark:bg-gray-700/50 rounded-b-lg">
          <button
            onClick={onClose}
            className="w-full bg-eyone-blue text-white py-2 px-4 rounded-lg hover:bg-eyone-blue/90 transition-colors"
          >
            Commencer l'aventure
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBonusModal;