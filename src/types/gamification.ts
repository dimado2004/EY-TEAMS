import { Timestamp } from 'firebase/firestore';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'daily' | 'weekly' | 'monthly';
  progress: number;
  total: number;
  reward: {
    type: 'points' | 'badge' | 'level';
    value: number | string;
  };
  completed: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  imageUrl?: string;
  unlockedAt?: Timestamp;
  category?: string;
  source?: 'level' | 'achievement' | 'special';
}

export interface GamificationLevel {
  level: number;
  title: string;
  minPoints: number;
  maxPoints: number;
  benefits: string[];
  badge?: {
    name: string;
    description: string;
    rarity: Badge['rarity'];
    imageUrl?: string;
  };
}

export interface GamificationProfile {
  userId: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  badges: Badge[];
  achievements: Achievement[];
  streak: {
    current: number;
    longest: number;
    lastActive: string;
  };
  leaderboard: {
    position: number;
    score: number;
    category: string;
  }[];
}

export const GAMIFICATION_LEVELS: GamificationLevel[] = [
  { 
    level: 50, 
    title: "Empereur", 
    minPoints: 49000, 
    maxPoints: Infinity, 
    benefits: ["Accès illimité", "Création de badges personnalisés"],
    badge: {
      name: "Empereur",
      description: "Atteint le plus haut niveau possible. Une légende dans l'organisation.",
      rarity: "legendary",
      imageUrl: "https://images.unsplash.com/photo-1563089145-599997674d42?w=200"
    }
  },
  { 
    level: 49, 
    title: "Shogun", 
    minPoints: 48000, 
    maxPoints: 48999, 
    benefits: ["Création d'événements spéciaux"],
    badge: {
      name: "Shogun",
      description: "Un pas de plus vers la perfection.",
      rarity: "legendary",
      imageUrl: "https://images.unsplash.com/photo-1588799362898-e7959ba3ba22?w=200"
    }
  },
  { 
    level: 48, 
    title: "Samouraï", 
    minPoints: 47000, 
    maxPoints: 47999, 
    benefits: ["Mentorat avancé"],
    badge: {
      name: "Samouraï",
      description: "Un guerrier accompli, fidèle à son code et à son équipe.",
      rarity: "legendary"
    }
  },
  { 
    level: 47, 
    title: "Ronin", 
    minPoints: 46000, 
    maxPoints: 46999, 
    benefits: ["Missions spéciales"],
    badge: {
      name: "Ronin",
      description: "Se déplace librement entre les projets, maîtrisant chacun d'eux.",
      rarity: "legendary"
    }
  },
  { 
    level: 46, 
    title: "Ninja", 
    minPoints: 45000, 
    maxPoints: 45999, 
    benefits: ["Défis personnalisés"],
    badge: {
      name: "Ninja",
      description: "Discret mais efficace. Résout les problèmes avant même qu'ils n'apparaissent.",
      rarity: "legendary"
    }
  },
  { 
    level: 45, 
    title: "Apprenti", 
    minPoints: 44000, 
    maxPoints: 44999, 
    benefits: ["Bonus d'équipe"],
    badge: {
      name: "Apprenti Légendaire",
      description: "Toujours en apprentissage, même à un niveau légendaire.",
      rarity: "legendary"
    }
  },
  { 
    level: 40, 
    title: "Champion", 
    minPoints: 39000, 
    maxPoints: 39999, 
    benefits: ["Défis avancés"],
    badge: {
      name: "Champion",
      description: "A prouvé sa maîtrise dans de nombreux défis difficiles.",
      rarity: "epic",
      imageUrl: "https://images.unsplash.com/photo-1614032686163-bdc24c13d0b6?w=200"
    }
  },
  { 
    level: 35, 
    title: "Tacticien", 
    minPoints: 34000, 
    maxPoints: 34999, 
    benefits: ["Planification avancée"],
    badge: {
      name: "Tacticien",
      description: "La stratégie et la planification n'ont plus de secrets pour vous.",
      rarity: "epic"
    }
  },
  { 
    level: 30, 
    title: "Vétéran", 
    minPoints: 29000, 
    maxPoints: 29999, 
    benefits: ["Expérience"],
    badge: {
      name: "Vétéran",
      description: "L'expérience et la sagesse acquises à travers de nombreux défis.",
      rarity: "epic",
      imageUrl: "https://images.unsplash.com/photo-1562240020-ce31ccb0fa7d?w=200"
    }
  },
  { 
    level: 25, 
    title: "Shaman", 
    minPoints: 24000, 
    maxPoints: 24999, 
    benefits: ["Sagesse"],
    badge: {
      name: "Shaman",
      description: "Guider l'équipe avec sagesse et vision.",
      rarity: "epic"
    }
  },
  { 
    level: 20, 
    title: "Épéiste", 
    minPoints: 19000, 
    maxPoints: 19999, 
    benefits: ["Technique"],
    badge: {
      name: "Épéiste",
      description: "Maîtrise technique de haut niveau.",
      rarity: "rare",
      imageUrl: "https://images.unsplash.com/photo-1590593162201-f67611a18b87?w=200"
    }
  },
  { 
    level: 15, 
    title: "Alchimiste", 
    minPoints: 14000, 
    maxPoints: 14999, 
    benefits: ["Transformation"],
    badge: {
      name: "Alchimiste",
      description: "Transforme les défis en opportunités et les problèmes en solutions.",
      rarity: "rare"
    }
  },
  { 
    level: 10, 
    title: "Patron", 
    minPoints: 9000, 
    maxPoints: 9999, 
    benefits: ["Leadership"],
    badge: {
      name: "Patron",
      description: "A démontré des qualités de leadership et d'initiative.",
      rarity: "rare",
      imageUrl: "https://images.unsplash.com/photo-1589786722741-e6d6601e5f08?w=200"
    }
  },
  { 
    level: 5, 
    title: "Futur Maître", 
    minPoints: 4000, 
    maxPoints: 4999, 
    benefits: ["Potentiel"],
    badge: {
      name: "Futur Maître",
      description: "Le potentiel d'excellence commence à se révéler.",
      rarity: "common"
    }
  },
  { 
    level: 3, 
    title: "Débutant", 
    minPoints: 2000, 
    maxPoints: 2999, 
    benefits: ["Bases"],
    badge: {
      name: "Débutant Avancé",
      description: "Progression constante et maîtrise des compétences fondamentales.",
      rarity: "common",
      imageUrl: "https://images.unsplash.com/photo-1624969862644-791f3dc98927?w=200" 
    }
  },
  { 
    level: 1, 
    title: "Bénéficiaire", 
    minPoints: 0, 
    maxPoints: 999, 
    benefits: ["Accès basique"],
    badge: {
      name: "Bénéficiaire",
      description: "Premier pas dans l'aventure. Bienvenue!",
      rarity: "common",
      imageUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=200"
    }
  }
];