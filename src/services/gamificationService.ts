import { 
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  getDocs,
  getDoc,
  setDoc,
  Timestamp,
  where,
  increment,
  limit,
  arrayUnion
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Achievement, GamificationProfile, Badge } from '../types/gamification';
import { notificationService } from './notificationService';

const COLLECTION_NAME = 'gamification';
const ACHIEVEMENTS_COLLECTION = 'achievements';

const XP_PER_LEVEL = 1000;

export const gamificationService = {
  async getProfile(userId: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        // Créer un profil par défaut si inexistant
        const defaultProfile: Omit<GamificationProfile, 'userId'> = {
          level: 1,
          xp: 0,
          nextLevelXp: XP_PER_LEVEL,
          badges: [],
          achievements: [],
          streak: {
            current: 0,
            longest: 0,
            lastActive: new Date().toISOString()
          },
          leaderboard: []
        };
        
        await this.createProfile(userId, defaultProfile);
        return { userId, ...defaultProfile };
      }
      
      return { userId, ...docSnap.data() } as GamificationProfile;
    } catch (error) {
      console.error('Error getting gamification profile:', error);
      throw error;
    }
  },

  async createProfile(userId: string, data: Omit<GamificationProfile, 'userId'>) {
    try {
      await setDoc(doc(db, COLLECTION_NAME, userId), {
        ...data,
        createdAt: Timestamp.now()
      });
      return { userId, ...data };
    } catch (error) {
      console.error('Error creating gamification profile:', error);
      throw error;
    }
  },

  async addXP(userId: string, amount: number) {
    try {
      const profile = await this.getProfile(userId);
      const newXP = profile.xp + amount;
      const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;
      
      // Vérifier si le niveau a augmenté
      if (newLevel > profile.level) {
        await notificationService.createNotification({
          userId,
          type: 'achievement',
          title: 'Niveau supérieur !',
          message: `Félicitations ! Vous avez atteint le niveau ${newLevel}`,
          priority: 'high',
          metadata: { level: newLevel }
        });
      }

      await updateDoc(doc(db, COLLECTION_NAME, userId), {
        xp: newXP,
        level: newLevel,
        nextLevelXp: (newLevel * XP_PER_LEVEL)
      });

      return { newXP, newLevel };
    } catch (error) {
      console.error('Error adding XP:', error);
      throw error;
    }
  },

  async awardBadge(userId: string, badge: Badge) {
    try {
      const profile = await this.getProfile(userId);
      if (profile.badges.some(b => b.id === badge.id)) return;

      const badgeWithTimestamp = {
        ...badge,
        unlockedAt: Timestamp.now()
      };

      await updateDoc(doc(db, COLLECTION_NAME, userId), {
        badges: arrayUnion(badgeWithTimestamp)
      });

      await notificationService.createNotification({
        userId,
        type: 'achievement',
        title: 'Nouveau badge !',
        message: `Vous avez obtenu le badge "${badge.name}"`,
        priority: 'medium',
        metadata: { badge: badge.id }
      });

      return badgeWithTimestamp;
    } catch (error) {
      console.error('Error awarding badge:', error);
      throw error;
    }
  },

  async updateStreak(userId: string) {
    try {
      const profile = await this.getProfile(userId);
      const lastActive = new Date(profile.streak.lastActive);
      const today = new Date();
      const diffDays = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));

      let newStreak = profile.streak.current;
      if (diffDays === 1) {
        // Continuer la série
        newStreak += 1;
      } else if (diffDays > 1) {
        // Réinitialiser la série
        newStreak = 1;
      }

      const newLongest = Math.max(newStreak, profile.streak.longest);

      await updateDoc(doc(db, COLLECTION_NAME, userId), {
        streak: {
          current: newStreak,
          longest: newLongest,
          lastActive: today.toISOString()
        }
      });

      // Vérifier les paliers de série
      if (newStreak === 7 || newStreak === 30 || newStreak === 100) {
        await this.awardBadge(userId, {
          id: `streak_${newStreak}`,
          name: `Série de ${newStreak} jours`,
          description: `Connecté ${newStreak} jours d'affilée`,
          rarity: newStreak >= 100 ? 'legendary' : newStreak >= 30 ? 'epic' : 'rare'
        });
      }

      return { current: newStreak, longest: newLongest };
    } catch (error) {
      console.error('Error updating streak:', error);
      throw error;
    }
  },

  async getLeaderboard(category: string = 'overall', limit: number = 10) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        orderBy('xp', 'desc'),
        limit(limit)
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc, index) => ({
        userId: doc.id,
        position: index + 1,
        score: doc.data().xp,
        category
      }));
    } catch (error) {
      console.error('Error getting leaderboard:', error);
      throw error;
    }
  },

  async checkAchievements(userId: string) {
    try {
      const profile = await this.getProfile(userId);
      const achievements = await this.getAvailableAchievements();

      for (const achievement of achievements) {
        if (!profile.achievements.includes(achievement.id) && achievement.progress >= achievement.total) {
          await this.completeAchievement(userId, achievement.id);
        }
      }
    } catch (error) {
      console.error('Error checking achievements:', error);
      throw error;
    }
  },

  async completeAchievement(userId: string, achievementId: string) {
    try {
      const achievement = await this.getAchievement(achievementId);
      if (!achievement) throw new Error('Achievement not found');

      await updateDoc(doc(db, COLLECTION_NAME, userId), {
        achievements: arrayUnion(achievementId)
      });

      // Ajouter XP et badge si applicable
      if (achievement.reward.type === 'points') {
        await this.addXP(userId, achievement.reward.value as number);
      } else if (achievement.reward.type === 'badge') {
        await this.awardBadge(userId, {
          id: achievement.reward.value as string,
          name: achievement.title,
          description: achievement.description,
          rarity: 'rare'
        });
      }

      await notificationService.createNotification({
        userId,
        type: 'achievement',
        title: 'Succès débloqué !',
        message: `Vous avez débloqué "${achievement.title}"`,
        priority: 'medium',
        metadata: { achievement: achievementId }
      });

      return achievement;
    } catch (error) {
      console.error('Error completing achievement:', error);
      throw error;
    }
  },

  async getAchievement(id: string) {
    try {
      const docRef = doc(db, ACHIEVEMENTS_COLLECTION, id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) return null;
      return { id: docSnap.id, ...docSnap.data() } as Achievement;
    } catch (error) {
      console.error('Error getting achievement:', error);
      throw error;
    }
  },

  async getAvailableAchievements() {
    try {
      const q = query(collection(db, ACHIEVEMENTS_COLLECTION));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Achievement[];
    } catch (error) {
      console.error('Error getting available achievements:', error);
      throw error;
    }
  }
};