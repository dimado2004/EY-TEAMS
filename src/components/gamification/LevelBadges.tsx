import React from 'react';
import { Trophy, Star, Shield } from 'lucide-react';
import { GAMIFICATION_LEVELS } from '../../types/gamification';
import type { Badge } from '../../types/badge';

interface LevelBadgesProps {
  userLevel: number;
  userBadges: Badge[];
  onSelectBadge: (badge: Badge) => void;
}

const LevelBadges: React.FC<LevelBadgesProps> = ({ userLevel, userBadges, onSelectBadge }) => {
  // Obtenir les badges de niveau avec leur statut (obtenu ou non)
  const getLevelBadges = () => {
    return GAMIFICATION_LEVELS
      .filter(level => level.badge && level.level <= 50) // Limiter pour ne pas surcharger
      .map(level => {
        const userHasBadge = userBadges.some(badge => badge.name === level.badge!.name);
        
        return {
          level: level.level,
          title: level.title,
          badge: {
            ...level.badge!,
            unlocked: userHasBadge || level.level <= userLevel,
            current: level.level === userLevel
          }
        };
      })
      .sort((a, b) => b.level - a.level); // Trier par niveau décroissant
  };

  const levelBadges = getLevelBadges();
  
  // Filtrer pour obtenir les badges débloqués et bloqués
  const unlockedBadges = levelBadges.filter(item => item.badge.unlocked);
  const lockedBadges = levelBadges.filter(item => !item.badge.unlocked);

  const handleBadgeClick = (levelBadge: any) => {
    if (levelBadge.badge.unlocked) {
      // Créer un objet badge au format attendu par le modal
      const badge: Badge = {
        id: `level-${levelBadge.level}`,
        name: levelBadge.badge.name,
        description: levelBadge.badge.description,
        rarity: levelBadge.badge.rarity,
        imageUrl: levelBadge.badge.imageUrl,
        category: 'level',
        source: 'level'
      };
      
      onSelectBadge(badge);
    }
  };
  
  // Si aucun badge n'est défini, afficher un message
  if (levelBadges.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        Aucun badge de niveau disponible.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Badges de niveau débloqués
          <span className="ml-2 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 text-xs px-2 py-1 rounded-full">
            {unlockedBadges.length}/{levelBadges.length}
          </span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {unlockedBadges.map((levelBadge) => (
            <div 
              key={`level-${levelBadge.level}`}
              className={`relative text-center cursor-pointer transform transition hover:scale-105 ${
                levelBadge.badge.current ? 'scale-105' : ''
              }`}
              onClick={() => handleBadgeClick(levelBadge)}
            >
              <div className={`relative w-16 h-16 mx-auto rounded-full overflow-hidden ${
                levelBadge.badge.rarity === 'legendary' ? 'ring-4 ring-yellow-500/50 dark:ring-yellow-500/30' :
                levelBadge.badge.rarity === 'epic' ? 'ring-4 ring-purple-500/50 dark:ring-purple-500/30' :
                levelBadge.badge.rarity === 'rare' ? 'ring-4 ring-blue-500/50 dark:ring-blue-500/30' :
                'ring-4 ring-gray-300/50 dark:ring-gray-500/30'
              }`}>
                {/* Badge image or fallback */}
                {levelBadge.badge.imageUrl ? (
                  <img
                    src={levelBadge.badge.imageUrl}
                    alt={levelBadge.badge.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className={`w-full h-full flex items-center justify-center ${
                    levelBadge.badge.rarity === 'legendary' ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                    levelBadge.badge.rarity === 'epic' ? 'bg-gradient-to-br from-purple-400 to-purple-600' :
                    levelBadge.badge.rarity === 'rare' ? 'bg-gradient-to-br from-blue-400 to-blue-600' :
                    'bg-gradient-to-br from-gray-400 to-gray-600'
                  }`}>
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                )}

                {/* Level indicator */}
                <div className="absolute bottom-0 right-0 bg-white dark:bg-gray-800 rounded-full w-7 h-7 flex items-center justify-center border-2 border-white dark:border-gray-800 shadow-sm">
                  <span className="text-xs font-bold">{levelBadge.level}</span>
                </div>
              </div>

              <h4 className="font-medium text-gray-900 dark:text-white mt-2 text-sm">{levelBadge.badge.name}</h4>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs ${
                levelBadge.badge.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                levelBadge.badge.rarity === 'epic' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' :
                levelBadge.badge.rarity === 'rare' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
                'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
              }`}>
                {levelBadge.badge.rarity}
              </span>

              {/* Current level indicator */}
              {levelBadge.badge.current && (
                <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full text-xs px-2 py-0.5">
                  Actuel
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Locked badges */}
      {lockedBadges.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-gray-400 dark:text-gray-500" />
            Badges à débloquer
            <span className="ml-2 bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 text-xs px-2 py-1 rounded-full">
              {lockedBadges.length} restants
            </span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {lockedBadges.slice(0, 8).map((levelBadge) => (
              <div 
                key={`locked-level-${levelBadge.level}`}
                className="relative text-center opacity-50 dark:opacity-40"
              >
                <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <Shield className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                  <div className="absolute inset-0 bg-gray-100/70 dark:bg-gray-800/70 flex items-center justify-center">
                    <Star className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                  </div>
                  
                  {/* Level indicator */}
                  <div className="absolute bottom-0 right-0 bg-gray-300 dark:bg-gray-600 rounded-full w-7 h-7 flex items-center justify-center border-2 border-white dark:border-gray-800 shadow-sm">
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-400">{levelBadge.level}</span>
                  </div>
                </div>

                <h4 className="font-medium text-gray-500 dark:text-gray-400 mt-2 text-sm">{levelBadge.badge.name}</h4>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                  Niveau {levelBadge.level}
                </span>
              </div>
            ))}
          </div>

          {lockedBadges.length > 8 && (
            <div className="text-center mt-4">
              <button className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300">
                + {lockedBadges.length - 8} autres badges à découvrir
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LevelBadges;