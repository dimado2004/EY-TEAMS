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
}

export interface GamificationLevel {
  level: number;
  title: string;
  minPoints: number;
  maxPoints: number;
  benefits: string[];
  badge?: string;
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
  { level: 50, title: "Empereur", minPoints: 49000, maxPoints: Infinity, benefits: ["Accès illimité", "Création de badges personnalisés"] },
  { level: 49, title: "Shogun", minPoints: 48000, maxPoints: 48999, benefits: ["Création d'événements spéciaux"] },
  { level: 48, title: "Samouraï", minPoints: 47000, maxPoints: 47999, benefits: ["Mentorat avancé"] },
  { level: 47, title: "Ronin", minPoints: 46000, maxPoints: 46999, benefits: ["Missions spéciales"] },
  { level: 46, title: "Ninja", minPoints: 45000, maxPoints: 45999, benefits: ["Défis personnalisés"] },
  { level: 45, title: "Apprenti", minPoints: 44000, maxPoints: 44999, benefits: ["Bonus d'équipe"] },
  { level: 44, title: "Disciple", minPoints: 43000, maxPoints: 43999, benefits: ["Bonus de collaboration"] },
  { level: 43, title: "Novice", minPoints: 42000, maxPoints: 42999, benefits: ["Bonus d'apprentissage"] },
  { level: 42, title: "Kensei", minPoints: 41000, maxPoints: 41999, benefits: ["Maîtrise technique"] },
  { level: 41, title: "Sensei", minPoints: 40000, maxPoints: 40999, benefits: ["Enseignement"] },
  { level: 40, title: "Champion", minPoints: 39000, maxPoints: 39999, benefits: ["Défis avancés"] },
  { level: 39, title: "Guerrier", minPoints: 38000, maxPoints: 38999, benefits: ["Missions spéciales"] },
  { level: 38, title: "Mestre", minPoints: 37000, maxPoints: 37999, benefits: ["Bonus de performance"] },
  { level: 37, title: "Shinobi", minPoints: 36000, maxPoints: 36999, benefits: ["Missions secrètes"] },
  { level: 36, title: "Assassin", minPoints: 35000, maxPoints: 35999, benefits: ["Défis techniques"] },
  { level: 35, title: "Tacticien", minPoints: 34000, maxPoints: 34999, benefits: ["Planification avancée"] },
  { level: 34, title: "Héros", minPoints: 33000, maxPoints: 33999, benefits: ["Reconnaissance"] },
  { level: 33, title: "Strategist", minPoints: 32000, maxPoints: 32999, benefits: ["Analyse avancée"] },
  { level: 32, title: "Explorateur", minPoints: 31000, maxPoints: 31999, benefits: ["Découverte"] },
  { level: 31, title: "Maître du Combat", minPoints: 30000, maxPoints: 30999, benefits: ["Expertise"] },
  { level: 30, title: "Vétéran", minPoints: 29000, maxPoints: 29999, benefits: ["Expérience"] },
  { level: 29, title: "Légende", minPoints: 28000, maxPoints: 28999, benefits: ["Reconnaissance"] },
  { level: 28, title: "Archer", minPoints: 27000, maxPoints: 27999, benefits: ["Précision"] },
  { level: 27, title: "Samurai en Formation", minPoints: 26000, maxPoints: 26999, benefits: ["Formation"] },
  { level: 26, title: "Monk", minPoints: 25000, maxPoints: 25999, benefits: ["Méditation"] },
  { level: 25, title: "Shaman", minPoints: 24000, maxPoints: 24999, benefits: ["Sagesse"] },
  { level: 24, title: "Scribe", minPoints: 23000, maxPoints: 23999, benefits: ["Documentation"] },
  { level: 23, title: "Génie", minPoints: 22000, maxPoints: 22999, benefits: ["Innovation"] },
  { level: 22, title: "Éclaireur", minPoints: 21000, maxPoints: 21999, benefits: ["Exploration"] },
  { level: 21, title: "Virtuose", minPoints: 20000, maxPoints: 20999, benefits: ["Maîtrise"] },
  { level: 20, title: "Épéiste", minPoints: 19000, maxPoints: 19999, benefits: ["Technique"] },
  { level: 19, title: "Roi du Code", minPoints: 18000, maxPoints: 18999, benefits: ["Programmation"] },
  { level: 18, title: "Cavalier", minPoints: 17000, maxPoints: 17999, benefits: ["Mobilité"] },
  { level: 17, title: "Ranger", minPoints: 16000, maxPoints: 16999, benefits: ["Exploration"] },
  { level: 16, title: "Médium", minPoints: 15000, maxPoints: 15999, benefits: ["Intuition"] },
  { level: 15, title: "Alchimiste", minPoints: 14000, maxPoints: 14999, benefits: ["Transformation"] },
  { level: 14, title: "Prêtre", minPoints: 13000, maxPoints: 13999, benefits: ["Support"] },
  { level: 13, title: "Invocateur", minPoints: 12000, maxPoints: 12999, benefits: ["Création"] },
  { level: 12, title: "Dompteur", minPoints: 11000, maxPoints: 11999, benefits: ["Contrôle"] },
  { level: 11, title: "Visionnaire", minPoints: 10000, maxPoints: 10999, benefits: ["Innovation"] },
  { level: 10, title: "Patron", minPoints: 9000, maxPoints: 9999, benefits: ["Leadership"] },
  { level: 9, title: "Sentinelle", minPoints: 8000, maxPoints: 8999, benefits: ["Vigilance"] },
  { level: 8, title: "Exécuteur", minPoints: 7000, maxPoints: 7999, benefits: ["Efficacité"] },
  { level: 7, title: "Disciple Avancé", minPoints: 6000, maxPoints: 6999, benefits: ["Progression"] },
  { level: 6, title: "Apprenti Doué", minPoints: 5000, maxPoints: 5999, benefits: ["Apprentissage"] },
  { level: 5, title: "Futur Maître", minPoints: 4000, maxPoints: 4999, benefits: ["Potentiel"] },
  { level: 4, title: "Novice Prometteur", minPoints: 3000, maxPoints: 3999, benefits: ["Promesse"] },
  { level: 3, title: "Débutant", minPoints: 2000, maxPoints: 2999, benefits: ["Bases"] },
  { level: 2, title: "Initié", minPoints: 1000, maxPoints: 1999, benefits: ["Initiation"] },
  { level: 1, title: "Bénéficiaire", minPoints: 0, maxPoints: 999, benefits: ["Accès basique"] }
];