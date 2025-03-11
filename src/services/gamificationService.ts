import { 
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  getDocs,
  getDoc,
  where,
  Timestamp,
  increment,
  orderBy,
  limit as firestoreLimit
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { badgeService } from './badgeService';
import { notificationService } from './notificationService';
import { GAMIFICATION_LEVELS } from '../types/gamification';

const COLLECTION_NAME = 'gamification';
const STREAK_BONUS_XP = 50; // Points bonus pour maintenir une série

export const gamificationService = {
  async addXP(userId: string, amount: number) {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();
      const currentXP = userData.points || 0;
      const newXP = currentXP + amount;
      
      // Trouver le niveau actuel et le nouveau niveau
      const currentLevel = GAMIFICATION_LEVELS.find(l => 
        currentXP >= l.minPoints && currentXP <= l.maxPoints
      );
      const newLevel = GAMIFICATION_LEVELS.find(l => 
        newXP >= l.minPoints && newXP <= l.maxPoints
      );

      // Mettre à jour les points et le niveau
      await updateDoc(userRef, {
        points: newXP,
        level: newLevel?.level || 1,
        title: newLevel?.title || 'Bénéficiaire'
      });

      // Si le niveau a augmenté
      if (newLevel && (!currentLevel || newLevel.level > currentLevel.level)) {
        // Notifier l'utilisateur
        await notificationService.createNotification({
          userId,
          type: 'achievement',
          title: 'Niveau supérieur !',
          message: `Félicitations ! Vous êtes maintenant ${newLevel.title} (niveau ${newLevel.level})`,
          priority: 'high',
          metadata: { 
            level: newLevel.level,
            title: newLevel.title,
            benefits: newLevel.benefits
          }
        });

        // Vérifier les badges liés au niveau
        await badgeService.checkUserBadgeEligibility(userId);
      }

      return { 
        newXP, 
        newLevel: newLevel?.level || 1,
        title: newLevel?.title || 'Bénéficiaire',
        benefits: newLevel?.benefits || []
      };
    } catch (error) {
      console.error('Error adding XP:', error);
      throw error;
    }
  },

  async updateStreak(userId: string) {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();
      const lastActive = new Date(userData.streak?.lastActive || 0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      lastActive.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));

      let newStreak = userData.streak?.current || 0;
      let bonusXP = 0;

      if (diffDays === 1) {
        // Série maintenue
        newStreak += 1;
        bonusXP = STREAK_BONUS_XP;
      } else if (diffDays > 1) {
        // Série perdue
        newStreak = 1;
      }

      const newLongest = Math.max(newStreak, userData.streak?.longest || 0);

      // Mettre à jour la série
      await updateDoc(userRef, {
        streak: {
          current: newStreak,
          longest: newLongest,
          lastActive: today.toISOString()
        }
      });

      // Ajouter les points bonus si la série est maintenue
      if (bonusXP > 0) {
        await this.addXP(userId, bonusXP);
        
        await notificationService.createNotification({
          userId,
          type: 'achievement',
          title: 'Série maintenue !',
          message: `+${bonusXP} XP pour avoir maintenu votre série de ${newStreak} jours !`,
          priority: 'medium',
          metadata: { streak: newStreak, bonusXP }
        });
      }

      // Vérifier les badges liés aux séries
      await badgeService.checkUserBadgeEligibility(userId);

      return { 
        current: newStreak, 
        longest: newLongest,
        bonusXP 
      };
    } catch (error) {
      console.error('Error updating streak:', error);
      throw error;
    }
  },

  async getLeaderboard(maxResults = 10) {
    try {
      const usersQuery = query(
        collection(db, 'users'),
        orderBy('points', 'desc'),
        firestoreLimit(maxResults)
      );
      
      const snapshot = await getDocs(usersQuery);
      return snapshot.docs.map((doc, index) => {
        const data = doc.data();
        const level = GAMIFICATION_LEVELS.find(l => 
          data.points >= l.minPoints && data.points <= l.maxPoints
        );
        
        return {
          userId: doc.id,
          position: index + 1,
          name: data.displayName || data.email,
          points: data.points || 0,
          level: level?.level || 1,
          title: level?.title || 'Bénéficiaire',
          avatar: data.avatar
        };
      });
    } catch (error) {
      console.error('Error getting leaderboard:', error);
      throw error;
    }
  },

  async getNextLevelInfo(points: number) {
    const currentLevel = GAMIFICATION_LEVELS.find(l => 
      points >= l.minPoints && points <= l.maxPoints
    );
    
    if (!currentLevel) return null;

    const nextLevel = GAMIFICATION_LEVELS.find(l => l.level === currentLevel.level + 1);
    if (!nextLevel) return null;

    return {
      currentLevel,
      nextLevel,
      pointsNeeded: nextLevel.minPoints - points,
      progress: ((points - currentLevel.minPoints) / (currentLevel.maxPoints - currentLevel.minPoints)) * 100
    };
  },

  getLevelTitle(level: number) {
    return GAMIFICATION_LEVELS.find(l => l.level === level)?.title || 'Bénéficiaire';
  },

  getPointsForLevel(level: number) {
    return GAMIFICATION_LEVELS.find(l => l.level === level)?.minPoints || 0;
  }
};