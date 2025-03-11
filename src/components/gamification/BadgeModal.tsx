import React from 'react';
import { Award, Zap } from 'lucide-react';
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

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md p-6">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full ${
              badge.rarity === 'legendary' ? 'bg-yellow-500 dark:bg-yellow-600' :
              badge.rarity === 'epic' ? 'bg-purple-500 dark:bg-purple-600' :
              badge.rarity === 'rare' ? 'bg-blue-500 dark:bg-blue-600' :
              'bg-gray-500 dark:bg-gray-600'
            } flex items-center justify-center relative group`}>
              <Award className="w-8 h-8 text-white" />
              <div className="absolute inset-0 bg-white/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{badge.name}</h3>
              <span className={`inline-block px-2 py-1 rounded-full text-xs ${
                badge.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                badge.rarity === 'epic' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' :
                badge.rarity === 'rare' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
                'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
              }`}>
                {badge.rarity}
              </span>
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
            <Zap className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />
            <span>Récompense : {badge.xpReward || 0} XP</span>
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