import { 
  collection,
  query,
  getDocs,
  getDoc,
  where,
  doc,
  Timestamp,
  orderBy,
  limit
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { taskService } from './taskService';
import type { Badge } from '../types/badge';
import type { TeamMember } from '../types/team';
import type { Achievement, AchievementProgress } from '../types/achievement';

const COLLECTION_NAME = 'badges';

export const achievementService = {
  async getMemberAchievements(memberId: string): Promise<Badge[]> {
    try {
      // Récupérer le document du membre
      const memberRef = doc(db, 'teamMembers', memberId);
      const memberDoc = await getDoc(memberRef);
      
      if (!memberDoc.exists()) {
        throw new Error('Membre non trouvé');
      }
      
      const memberData = memberDoc.data() as TeamMember;
      
      // Récupérer les badges du membre
      const badges = memberData.badges || [];
      
      return badges;
    } catch (error) {
      console.error('Error getting member achievements:', error);
      return []; // Retourner un tableau vide en cas d'erreur
    }
  },

  async getMemberStats(memberId: string): Promise<AchievementProgress> {
    try {
      // Récupérer le document du membre
      const memberRef = doc(db, 'teamMembers', memberId);
      const memberDoc = await getDoc(memberRef);
      
      if (!memberDoc.exists()) {
        throw new Error('Membre non trouvé');
      }
      
      const memberData = memberDoc.data() as TeamMember;
      
      // Obtenir les statistiques de performance simulées
      const performance = await this.getMemberPerformance(memberId);
      
      // Récupérer les statistiques de tâches et de feedback
      // Si ces appels échouent, utiliser des valeurs par défaut
      let taskCompletion = 0;
      let feedbackScore = 0;
      
      try {
        const completedTasks = await taskService.getCompletedTasksCount(memberId);
        taskCompletion = (completedTasks / 10) * 100; // Exemple: 10 tâches = 100%
      } catch (err) {
        console.error('Error getting completed tasks count:', err);
      }
      
      try {
        const feedbackCount = await this.getFeedbackCount(memberId);
        feedbackScore = (feedbackCount / 5) * 100; // Exemple: 5 feedbacks = 100%
      } catch (err) {
        console.error('Error getting feedback count:', err);
      }
      
      return {
        taskCompletion,
        feedbackScore,
        teamContribution: Math.min((memberData.points || 0) / 1000 * 100, 100), // Points sur 1000
        innovationScore: Math.min(((memberData.level || 1) - 1) / 10 * 100, 100), // Niveau sur 10
        ...performance
      };
    } catch (error) {
      console.error('Error getting member stats:', error);
      // Retourner des valeurs par défaut en cas d'erreur
      return {
        taskCompletion: 0,
        feedbackScore: 0,
        teamContribution: 0,
        innovationScore: 0,
        productivity: 0,
        quality: 0,
        collaboration: 0,
        innovation: 0
      };
    }
  },

  async getMemberPerformance(memberId: string) {
    try {
      // Ici, vous pourriez récupérer des métriques de performance plus détaillées
      // Pour l'exemple, nous utilisons des valeurs fixes
      return {
        productivity: 87,
        quality: 92,
        collaboration: 95,
        innovation: 88
      };
    } catch (error) {
      console.error('Error getting member performance:', error);
      return {
        productivity: 0,
        quality: 0,
        collaboration: 0,
        innovation: 0
      };
    }
  },

  async getFeedbackCount(memberId: string): Promise<number> {
    try {
      const feedbackQuery = query(
        collection(db, 'feedback'),
        where('to.id', '==', memberId)
      );
      
      const snapshot = await getDocs(feedbackQuery);
      return snapshot.size;
    } catch (error) {
      console.error('Error getting feedback count:', error);
      return 0;
    }
  },

  async getRecentAchievements(memberId: string, limit: number = 5): Promise<Badge[]> {
    try {
      // Récupérer le document du membre
      const memberRef = doc(db, 'teamMembers', memberId);
      const memberDoc = await getDoc(memberRef);
      
      if (!memberDoc.exists()) {
        throw new Error('Membre non trouvé');
      }
      
      const memberData = memberDoc.data() as TeamMember;
      
      // Extraire les badges du membre (ou retourner un tableau vide s'il n'y en a pas)
      const badges = memberData.badges || [];
      
      // Trier les badges par date d'attribution si disponible
      const sortedBadges = [...badges].sort((a, b) => {
        // Si les badges ont des dates d'attribution, les utiliser pour le tri
        if (a.awardedAt && b.awardedAt) {
          return b.awardedAt.seconds - a.awardedAt.seconds;
        }
        // Sinon, on ne change pas l'ordre
        return 0;
      });
      
      return sortedBadges.slice(0, limit);
    } catch (error) {
      console.error('Error getting recent achievements:', error);
      return [];
    }
  },

  async getLevelProgress(memberId: string) {
    try {
      // Récupérer le document du membre
      const memberRef = doc(db, 'teamMembers', memberId);
      const memberDoc = await getDoc(memberRef);
      
      if (!memberDoc.exists()) {
        throw new Error('Membre non trouvé');
      }
      
      const memberData = memberDoc.data() as TeamMember;
      
      // Calculer la progression vers le prochain niveau
      const currentLevel = memberData.level || 1;
      const currentPoints = memberData.points || 0;
      
      // Niveau suivant (simulé pour l'exemple)
      const nextLevelPoints = currentLevel * 1000;
      const pointsForCurrentLevel = (currentLevel - 1) * 1000;
      const pointsNeededForNextLevel = nextLevelPoints - currentPoints;
      const progress = ((currentPoints - pointsForCurrentLevel) / (nextLevelPoints - pointsForCurrentLevel)) * 100;
      
      return {
        currentLevel,
        nextLevel: currentLevel + 1,
        pointsNeeded: pointsNeededForNextLevel,
        progress: Math.max(0, Math.min(100, progress))
      };
    } catch (error) {
      console.error('Error getting level progress:', error);
      // Valeurs par défaut en cas d'erreur
      return {
        currentLevel: 1,
        nextLevel: 2,
        pointsNeeded: 1000,
        progress: 0
      };
    }
  }
};

export default achievementService;