import React from 'react';
import { Award } from 'lucide-react';
import type { Badge } from '../../types/badge';

interface BadgeGridProps {
  badges: Badge[];
  onSelectBadge: (badge: Badge) => void;
}

// Images des badges
const BADGE_IMAGES = {
  'Bénéficiaire': 'https://images.unsplash.com/photo-1533294455009-a77b7557d2d1?w=200',
  'Ponctuel': 'https://images.unsplash.com/photo-1508962914676-134849a727f0?w=200',
  'Assidu': 'https://images.unsplash.com/photo-1589486187852-c06818e6c060?w=200',
  'Collaborateur': 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=200',
  'Expert': 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=200',
  'Innovateur': 'https://images.unsplash.com/photo-1579548122080-c35fd6820ecb?w=200',
  'Mentor': 'https://images.unsplash.com/photo-1517245386807-9b4d0d6f9a60?w=200',
  'Leader': 'https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=200'
};

const BadgeGrid: React.FC<BadgeGridProps> = ({ badges, onSelectBadge }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {badges.map((badge, index) => (
        <div 
          key={index} 
          className="text-center cursor-pointer hover:scale-105 transition-transform"
          onClick={() => onSelectBadge(badge)}
        >
          <div className={`w-24 h-24 mx-auto rounded-xl relative group overflow-hidden ${
            badge.rarity === 'legendary' ? 'ring-4 ring-yellow-500/50' :
            badge.rarity === 'epic' ? 'ring-4 ring-purple-500/50' :
            badge.rarity === 'rare' ? 'ring-4 ring-blue-500/50' :
            'ring-4 ring-gray-500/50'
          }`}>
            {/* Image du badge */}
            <img
              src={BADGE_IMAGES[badge.name as keyof typeof BADGE_IMAGES] || 'https://images.unsplash.com/photo-1533294455009-a77b7557d2d1?w=200'}
              alt={badge.name}
              className="w-full h-full object-cover"
            />
            
            {/* Overlay au survol */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-2">
              <Award className="w-6 h-6 text-white" />
            </div>

            {/* Effet de brillance */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          </div>

          <h4 className="font-medium text-gray-900 dark:text-white mt-3">{badge.name}</h4>
          <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${
            badge.rarity === 'legendary' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
            badge.rarity === 'epic' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' :
            badge.rarity === 'rare' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
            'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
          }`}>
            {badge.rarity}
          </span>
          {badge.awardedAt && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Obtenu le {new Date(badge.awardedAt.seconds * 1000).toLocaleDateString()}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

export default BadgeGrid;