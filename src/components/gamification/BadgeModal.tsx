import React from 'react';
import { Award, Trophy, Zap, Star, Shield } from 'lucide-react';
import type { Badge } from '../../types/badge';

interface BadgeModalProps {
  badge: Badge;
  onClose: () => void;
}

const BadgeModal: React.FC<BadgeModalProps> = ({ badge, onClose }) => {
  // Format the date safely, handling cases where awardedAt might be undefined
  const formatAwardDate = () => {
    if (!badge.awardedAt) return 'Non obtenu';
    if (typeof badge.awardedAt === 'string') return new Date(badge.awardedAt).toLocaleDateString();
    if ('seconds' in badge.awardedAt) {
      return new Date(badge.awardedAt.seconds * 1000).toLocaleDateString();
    }
    return 'Date invalide';
  };

  // Determine badge icon based on category/source
  const getBadgeIcon = () => {
    if (badge.source === 'level') {
      return <Shield className="w-8 h-8 text-white" />;
    } else if (badge.category === 'performance') {
      return <Zap className="w-8 h-8 text-white" />;
    } else if (badge.category === 'achievement') {
      return <Trophy className="w-8 h-8 text-white" />;
    } else {
      return <Award className="w-8 h-8 text-white" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md p-6">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full ${
              badge.rarity === 'legendary' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 dark:from-yellow-500 dark:to-yellow-700' :
              badge.rarity === 'epic' ? 'bg-gradient-to-r from-purple-400 to-purple-600 dark:from-purple-500 dark:to-purple-700' :
              badge.rarity === 'rare' ? 'bg-gradient-to-r from-blue-400 to-blue-600 dark:from-blue-500 dark:to-blue-700' :
              'bg-gradient-to-r from-gray-400 to-gray-600 dark:from-gray-500 dark:to-gray-700'
            } flex items-center justify-center relative group`}>
              {badge.imageUrl ? (
                <img 
                  src={badge.imageUrl} 
                  alt={badge.name}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                getBadgeIcon()
              )}
              <div className="absolute inset-0 bg-white/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{badge.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                  badge.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                  badge.rarity === 'epic' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' :
                  badge.rarity === 'rare' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
                  'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                }`}>
                  {badge.rarity}
                </span>
                {badge.source === 'level' && (
                  <span className="inline-block px-2 py-1 rounded-full text-xs bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300">
                    Badge de niveau
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            ×
          </button>
        </div>

        <p className="text-gray-600 dark:text-gray-300 mb-4">{badge.description}</p>

        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
            <Star className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
            <span>
              {badge.source === 'level' 
                ? "Débloqué en atteignant un niveau" 
                : "Récompense pour les réalisations"
              }
            </span>
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {formatAwardDate()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BadgeModal;