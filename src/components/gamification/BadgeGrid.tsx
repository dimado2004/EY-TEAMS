import React from 'react';
import { Award, Shield } from 'lucide-react';
import type { Badge } from '../../types/badge';

interface BadgeGridProps {
  badges: Badge[];
  onSelectBadge: (badge: Badge) => void;
}

// Images des badges
const BADGE_IMAGES = {
  Bénéficiaire:
    'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=200',
  Ponctuel:
    'https://images.unsplash.com/photo-1508962914676-134849a727f0?w=200',
  Assidu: 'https://images.unsplash.com/photo-1589486187852-c06818e6c060?w=200',
  Collaborateur:
    'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=200',
  Expert: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=200',
  Innovateur:
    'https://images.unsplash.com/photo-1579548122080-c35fd6820ecb?w=200',
  Mentor: 'https://images.unsplash.com/photo-1517245386807-9b4d0d6f9a60?w=200',
  Leader: 'https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=200',
  Vétéran: 'https://images.unsplash.com/photo-1562240020-ce31ccb0fa7d?w=200',
  Champion:
    'https://images.unsplash.com/photo-1614032686163-bdc24c13d0b6?w=200',
  Patron: 'https://images.unsplash.com/photo-1589786722741-e6d6601e5f08?w=200',
  Épéiste: 'https://images.unsplash.com/photo-1590593162201-f67611a18b87?w=200',
  Empereur: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=200',
  Shogun: 'https://images.unsplash.com/photo-1588799362898-e7959ba3ba22?w=200',
  Kensei: 'https://images.unsplash.com/photo-1573145382395-f73d3b1c27b3?w=200',
  Sensei: 'https://images.unsplash.com/photo-1517947463580-06a3445856f1?w=200',
  Guerrier:
    'https://images.unsplash.com/photo-1612212351054-bbb55f15f160?w=200',
  Mestre: 'https://images.unsplash.com/photo-1556125029-1b863d06b8e2?w=200',
  Shinobi: 'https://images.unsplash.com/photo-1570306637320-0e3bca8b8bc5?w=200',
  Assassin:
    'https://images.unsplash.com/photo-1573127292424-dc7456d4229e?w=200',
  Tacticien:
    'https://images.unsplash.com/photo-1582285863816-68599a4e5f55?w=200',
  Héros: 'https://images.unsplash.com/photo-1519822753777-292f8c67ea1f?w=200',
  Strategist:
    'https://images.unsplash.com/photo-1574943855277-6011b0a2745b?w=200',
  Explorateur:
    'https://images.unsplash.com/photo-1536670309428-687ef0d98a4d?w=200',
  'Maître du Combat':
    'https://images.unsplash.com/photo-1593473228304-5b18a4159d7b?w=200',
  Légende: 'https://images.unsplash.com/photo-1580300876345-31ac87a53a99?w=200',
  Archer: 'https://images.unsplash.com/photo-1590593162201-f67611a18b87?w=200',
  'Samurai en Formation':
    'https://images.unsplash.com/photo-1563195203-7429d1a2cbdf?w=200',
  Monk: 'https://images.unsplash.com/photo-1560892170-8cb0b67f2e64?w=200',
  Shaman: 'https://images.unsplash.com/photo-1582170975451-bc73627c27f7?w=200',
  Scribe: 'https://images.unsplash.com/photo-1521559497702-cfb08e502a7c?w=200',
  Génie: 'https://images.unsplash.com/photo-1574362373720-7ea4c7db231f?w=200',
  Éclaireur:
    'https://images.unsplash.com/photo-1532938350972-93f63f3a9ac3?w=200',
  Virtuose:
    'https://images.unsplash.com/photo-1574064393733-bdb283ce1c2b?w=200',
  Cavalier: 'https://images.unsplash.com/photo-1575568044-6153ef212e44?w=200',
  Ranger: 'https://images.unsplash.com/photo-1565128830-cfc3c7f8d5fa?w=200',
  Médium: 'https://images.unsplash.com/photo-1576543723624-69ea7b3fa651?w=200',
  Alchimiste:
    'https://images.unsplash.com/photo-1571561425330-c17bb2fc7e3c?w=200',
  Prêtre: 'https://images.unsplash.com/photo-1604970422892-75bc8fc6f755?w=200',
  Invocateur:
    'https://images.unsplash.com/photo-1594161457410-3b121fb3623c?w=200',
  Dompteur: 'https://images.unsplash.com/photo-1569080916-bf02ea9e92fd?w=200',
  Visionnaire:
    'https://images.unsplash.com/photo-1593171316282-0565422da0a1?w=200',
  Sentinelle:
    'https://images.unsplash.com/photo-1574984085513-2e07812d7285?w=200',
  Exécuteur:
    'https://images.unsplash.com/photo-1589802464556-4026311a94e7?w=200',
  'Disciple Avancé':
    'https://images.unsplash.com/photo-1580836030599-e06e98d3bff2?w=200',
  'Apprenti Doué':
    'https://images.unsplash.com/photo-1590425931886-99b5b9f62b7e?w=200',
  'Futur Maître':
    'https://images.unsplash.com/photo-1579947787949-bc2b6b8d47a3?w=200',
  'Novice Prometteur':
    'https://images.unsplash.com/photo-1587816584017-6f72711c39da?w=200',
  Débutant:
    'https://images.unsplash.com/photo-1589327803883-8cc9ed24930c?w=200',
  Initié: 'https://images.unsplash.com/photo-1577720319981-948ed3f8b6d8?w=200',
};

// Fonction pour grouper les badges par catégorie
const groupBadgesByCategory = (badges: Badge[]) => {
  const grouped: Record<string, Badge[]> = {
    level: [],
    achievement: [],
    special: [],
    other: [],
  };

  badges.forEach((badge) => {
    if (badge.source === 'level') {
      grouped.level.push(badge);
    } else if (badge.source === 'achievement') {
      grouped.achievement.push(badge);
    } else if (badge.source === 'special') {
      grouped.special.push(badge);
    } else {
      grouped.other.push(badge);
    }
  });

  return grouped;
};

const BadgeGrid: React.FC<BadgeGridProps> = ({ badges, onSelectBadge }) => {
  // Grouper les badges
  const groupedBadges = groupBadgesByCategory(badges);

  // S'il n'y a pas de badges, afficher un message
  if (badges.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        Aucun badge gagné pour le moment. Complétez des tâches et atteignez des
        niveaux pour en obtenir !
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Badges de niveau - en premier s'ils existent */}
      {groupedBadges.level.length > 0 && (
        <div>
          <h4 className="text-base font-medium text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-500" />
            Badges de niveau
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {groupedBadges.level.map((badge, index) => (
              <div
                key={index}
                className="text-center cursor-pointer hover:scale-105 transition-transform"
                onClick={() => onSelectBadge(badge)}
              >
                <div
                  className={`w-16 h-16 mx-auto rounded-xl relative group overflow-hidden ${
                    badge.rarity === 'legendary'
                      ? 'ring-4 ring-yellow-500/50'
                      : badge.rarity === 'epic'
                      ? 'ring-4 ring-purple-500/50'
                      : badge.rarity === 'rare'
                      ? 'ring-4 ring-blue-500/50'
                      : 'ring-4 ring-gray-500/50'
                  }`}
                >
                  {/* Image du badge */}
                  {badge.imageUrl ? (
                    <img
                      src={badge.imageUrl}
                      alt={badge.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center ${
                        badge.rarity === 'legendary'
                          ? 'bg-gradient-to-b from-yellow-400 to-yellow-600'
                          : badge.rarity === 'epic'
                          ? 'bg-gradient-to-b from-purple-400 to-purple-600'
                          : badge.rarity === 'rare'
                          ? 'bg-gradient-to-b from-blue-400 to-blue-600'
                          : 'bg-gradient-to-b from-gray-400 to-gray-600'
                      }`}
                    >
                      <Shield className="w-8 h-8 text-white" />
                    </div>
                  )}

                  {/* Overlay au survol */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-2">
                    <Award className="w-6 h-6 text-white" />
                  </div>

                  {/* Effet de brillance */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </div>

                <h4 className="font-medium text-gray-900 dark:text-white mt-3">
                  {badge.name}
                </h4>
                <span
                  className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${
                    badge.rarity === 'legendary'
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                      : badge.rarity === 'epic'
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
                      : badge.rarity === 'rare'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {badge.rarity}
                </span>
                {badge.awardedAt && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Obtenu le{' '}
                    {new Date(
                      badge.awardedAt.seconds * 1000
                    ).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Autres badges */}
      {groupedBadges.other.length > 0 && (
        <div>
          <h4 className="text-base font-medium text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-500" />
            Autres badges
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {groupedBadges.other.map((badge, index) => (
              <div
                key={index}
                className="text-center cursor-pointer hover:scale-105 transition-transform"
                onClick={() => onSelectBadge(badge)}
              >
                <div
                  className={`w-16 h-16 mx-auto rounded-xl relative group overflow-hidden ${
                    badge.rarity === 'legendary'
                      ? 'ring-4 ring-yellow-500/50'
                      : badge.rarity === 'epic'
                      ? 'ring-4 ring-purple-500/50'
                      : badge.rarity === 'rare'
                      ? 'ring-4 ring-blue-500/50'
                      : 'ring-4 ring-gray-500/50'
                  }`}
                >
                  {/* Image du badge */}
                  <img
                    src={
                      BADGE_IMAGES[badge.name as keyof typeof BADGE_IMAGES] ||
                      'https://images.unsplash.com/photo-1533294455009-a77b7557d2d1?w=200'
                    }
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

                <h4 className="font-medium text-gray-900 dark:text-white mt-3">
                  {badge.name}
                </h4>
                <span
                  className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${
                    badge.rarity === 'legendary'
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                      : badge.rarity === 'epic'
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
                      : badge.rarity === 'rare'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {badge.rarity}
                </span>
                {badge.awardedAt && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Obtenu le{' '}
                    {new Date(
                      badge.awardedAt.seconds * 1000
                    ).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BadgeGrid;
