import React from 'react';
import { X, Flame, Gift, Star, Trophy } from 'lucide-react';

interface StreakRewardsModalProps {
  onClose: () => void;
  streakDays: number;
  bonusPoints: number;
  isStreakMaintained: boolean;
}

const StreakRewardsModal: React.FC<StreakRewardsModalProps> = ({ 
  onClose,
  streakDays,
  bonusPoints,
  isStreakMaintained
}) => {
  // Déterminer le niveau de récompense (augmente avec la durée de la série)
  const getRewardTier = () => {
    if (streakDays >= 30) return { tier: 'legendary', color: 'from-yellow-600 to-amber-400' };
    if (streakDays >= 14) return { tier: 'epic', color: 'from-purple-600 to-indigo-400' };
    if (streakDays >= 7) return { tier: 'rare', color: 'from-blue-600 to-cyan-400' };
    return { tier: 'common', color: 'from-green-600 to-teal-400' };
  };
  
  const rewardTier = getRewardTier();
  
  // Message dynamique basé sur la longueur de série
  const getMessage = () => {
    if (!isStreakMaintained) return "Nouvelle série démarrée!";
    if (streakDays >= 30) return "Incroyable! Votre série est légendaire!";
    if (streakDays >= 14) return "Excellente constance! Continuez ainsi!";
    if (streakDays >= 7) return "Une semaine complète! Impressionnant!";
    if (streakDays >= 3) return "Vous prenez le rythme!";
    return "Bonne continuation!";
  };

  return (
    <div className="fixed inset-0 bg-black/60 dark:bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="relative bg-white dark:bg-gray-800 rounded-xl w-full max-w-md overflow-hidden">
        {/* Header avec animation de flammes */}
        <div className={`bg-gradient-to-r ${rewardTier.color} p-6 text-white relative overflow-hidden`}>
          {/* Effet de particules animées */}
          <div className="absolute inset-0">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute bg-white/20 rounded-full animate-float"
                style={{
                  width: `${Math.random() * 8 + 4}px`,
                  height: `${Math.random() * 8 + 4}px`,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  animationDuration: `${Math.random() * 6 + 3}s`,
                  animationDelay: `-${Math.random() * 2}s`
                }}
              />
            ))}
          </div>
          
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="relative z-10 flex items-center justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-white/30 rounded-full blur-lg animate-pulse"></div>
              <div className="relative bg-white/20 p-4 rounded-full">
                <Flame className="w-16 h-16 text-white" />
              </div>
            </div>
          </div>
          
          <div className="text-center relative z-10">
            <h2 className="text-2xl font-bold">
              {isStreakMaintained ? "Série maintenue!" : "Nouvelle série!"}
            </h2>
            <div className="flex items-center justify-center gap-1 mt-1">
              <Flame className="w-5 h-5 text-yellow-300" />
              <span className="text-lg">
                {streakDays} {streakDays === 1 ? 'jour' : 'jours'} {isStreakMaintained ? 'consécutifs' : ''}
              </span>
            </div>
            <p className="text-white/90 mt-2">
              {getMessage()}
            </p>
          </div>
        </div>
        
        {/* Contenu */}
        <div className="p-6">
          {/* Informations de récompense */}
          <div className="mb-6 bg-gray-50 dark:bg-gray-700/40 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-purple-500 dark:text-purple-400" />
                <span className="font-medium text-gray-900 dark:text-white">Récompense</span>
              </div>
              <div className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400">
                <Star className="w-5 h-5" />
                <span className="font-bold">+{bonusPoints} XP</span>
              </div>
            </div>
            
            <div className="mt-3 text-sm text-gray-600 dark:text-gray-300">
              {isStreakMaintained ? (
                <p>
                  Vous avez maintenu votre série pendant {streakDays} {streakDays === 1 ? 'jour' : 'jours'}. 
                  Continuez à vous connecter chaque jour pour augmenter vos récompenses!
                </p>
              ) : (
                <p>
                  Vous avez démarré une nouvelle série. Revenez chaque jour pour augmenter vos récompenses!
                </p>
              )}
            </div>
          </div>
          
          {/* Prochains paliers */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
              Prochains paliers
            </h3>
            
            <div className="space-y-2">
              {[
                { days: 3, bonus: 75, label: "3 jours" },
                { days: 7, bonus: 100, label: "1 semaine" },
                { days: 14, bonus: 150, label: "2 semaines" },
                { days: 30, bonus: 300, label: "1 mois" },
                { days: 60, bonus: 500, label: "2 mois" }
              ]
                .filter(tier => tier.days > streakDays)
                .slice(0, 3)
                .map((tier, index) => (
                  <div 
                    key={tier.days}
                    className={`flex items-center justify-between p-2 rounded-lg ${
                      index === 0 
                        ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800'
                        : 'bg-gray-50 dark:bg-gray-700/30' 
                    }`}
                  >
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {tier.label}
                    </span>
                    <span className="text-sm text-blue-600 dark:text-blue-400">
                      +{tier.bonus} XP
                    </span>
                  </div>
              ))}
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2"
          >
            <Flame className="w-4 h-4" />
            <span>Continuer</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StreakRewardsModal;