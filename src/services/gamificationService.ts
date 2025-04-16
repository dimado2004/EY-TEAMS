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
  limit as firestoreLimit,
  arrayUnion,
  setDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { badgeService } from './badgeService';
import { notificationService } from './notificationService';
import { GAMIFICATION_LEVELS } from '../types/gamification';
import { activityLogService } from './activityLogService';

const COLLECTION_NAME = 'gamification';
const STREAK_BONUS_XP = 50; // Points bonus pour maintenir une série
const STREAK_MULTIPLIER = {
  3: 1.5,  // 3 jours = 75 points
  7: 2,    // 7 jours = 100 points
  14: 3,   // 14 jours = 150 points
  30: 6,   // 30 jours = 300 points
  60: 10,  // 60 jours = 500 points
  90: 15   // 90 jours = 750 points
};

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
        currentXP >= l.minPoints && 
        (currentXP < l.maxPoints || l.maxPoints === Infinity)
      );
      const newLevel = GAMIFICATION_LEVELS.find(l => 
        newXP >= l.minPoints && 
        (newXP < l.maxPoints || l.maxPoints === Infinity)
      );

      // Mettre à jour les points et le niveau
      await updateDoc(userRef, {
        points: newXP,
        level: newLevel?.level || 1,
        title: newLevel?.title || 'Bénéficiaire'
      });

      // Si le niveau a augmenté
      if (newLevel && (!currentLevel || newLevel.level > currentLevel.level)) {
        // Ajouter le badge du niveau s'il existe
        if (newLevel.badge) {
          const badgeToAward = {
            name: newLevel.badge.name,
            description: newLevel.badge.description || `Badge du niveau ${newLevel.level} - ${newLevel.title}`,
            rarity: newLevel.badge.rarity,
            imageUrl: newLevel.badge.imageUrl,
            awardedAt: Timestamp.now(),
            category: 'level',
            source: 'level'
          };

          // Ajouter le badge à l'utilisateur
          await updateDoc(userRef, {
            badges: arrayUnion(badgeToAward)
          });

          // Créer un log d'activité pour le badge
          await activityLogService.createLog({
            type: 'achievement',
            action: 'award',
            userId,
            userName: userData.displayName || userData.email,
            userAvatar: userData.avatar || '',
            targetId: userId,
            targetName: userData.displayName || userData.email,
            details: `a obtenu le badge "${badgeToAward.name}" en atteignant le niveau ${newLevel.level}`,
            metadata: {
              badgeName: badgeToAward.name,
              badgeRarity: badgeToAward.rarity,
              level: newLevel.level,
              levelTitle: newLevel.title
            }
          });
        }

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
            benefits: newLevel.benefits,
            badge: newLevel.badge ? newLevel.badge.name : null
          }
        });

        // Créer un log d'activité pour le niveau
        await activityLogService.createLog({
          type: 'achievement',
          action: 'award',
          userId,
          userName: userData.displayName || userData.email,
          userAvatar: userData.avatar || '',
          targetId: userId,
          targetName: userData.displayName || userData.email,
          details: `a atteint le niveau ${newLevel.level} - ${newLevel.title}`,
          metadata: {
            level: newLevel.level,
            title: newLevel.title,
            previousLevel: currentLevel?.level || 0
          }
        });

        // Vérifier les badges liés au niveau
        await badgeService.checkUserBadgeEligibility(userId);
      }

      return { 
        newXP, 
        newLevel: newLevel?.level || 1,
        title: newLevel?.title || 'Bénéficiaire',
        benefits: newLevel?.benefits || [],
        levelUpOccurred: newLevel && (!currentLevel || newLevel.level > currentLevel.level),
        receivedBadge: newLevel?.badge ? {
          name: newLevel.badge.name,
          rarity: newLevel.badge.rarity,
          description: newLevel.badge.description
        } : null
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
      const streak = userData.streak || { current: 0, longest: 0, lastActive: '' };
      const lastActive = streak.lastActive ? new Date(streak.lastActive) : new Date(0);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      lastActive.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));

      let newStreak = streak.current;
      let bonusXP = STREAK_BONUS_XP;
      let isStreakMaintained = false;

      // Si l'utilisateur s'est déjà connecté aujourd'hui
      if (diffDays === 0) {
        // Déjà mis à jour aujourd'hui, ne rien faire
        return { 
          current: streak.current, 
          longest: streak.longest,
          bonusXP: 0,
          maintained: false 
        };
      }
      // Si l'utilisateur était actif hier (série maintenue)
      else if (diffDays === 1) {
        // Série maintenue
        newStreak += 1;
        isStreakMaintained = true;
        
        // Appliquer un multiplicateur de bonus selon la longueur de la série
        if (newStreak >= 90) bonusXP *= STREAK_MULTIPLIER[90] || 15;
        else if (newStreak >= 60) bonusXP *= STREAK_MULTIPLIER[60] || 10;
        else if (newStreak >= 30) bonusXP *= STREAK_MULTIPLIER[30] || 6;
        else if (newStreak >= 14) bonusXP *= STREAK_MULTIPLIER[14] || 3;
        else if (newStreak >= 7) bonusXP *= STREAK_MULTIPLIER[7] || 2;
        else if (newStreak >= 3) bonusXP *= STREAK_MULTIPLIER[3] || 1.5;
      } 
      // Plus d'un jour d'écart (série perdue)
      else {
        // Série perdue, recommencer à 1
        newStreak = 1;
        bonusXP = 0; // Pas de bonus XP pour une nouvelle série
        isStreakMaintained = false;
      }

      const newLongest = Math.max(newStreak, streak.longest || 0);

      // Mettre à jour la série
      await updateDoc(userRef, {
        streak: {
          current: newStreak,
          longest: newLongest,
          lastActive: today.toISOString()
        }
      });

      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'update',
        userId,
        userName: userData.displayName || userData.email,
        userAvatar: userData.avatar || '',
        targetId: userId,
        targetName: userData.displayName || userData.email,
        details: isStreakMaintained 
          ? `a maintenu sa série de ${newStreak} jours` 
          : `a démarré une nouvelle série`,
        metadata: {
          streakDays: newStreak,
          isStreakMaintained,
          bonusXP
        }
      });

      // Si la série est maintenue et que le bonus est > 0, ajouter les points
      if (bonusXP > 0) {
        await this.addXP(userId, bonusXP);
        
        await notificationService.createNotification({
          userId,
          type: 'achievement',
          title: 'Série maintenue!',
          message: `+${bonusXP} XP pour avoir maintenu votre série de ${newStreak} jours!`,
          priority: 'medium',
          metadata: { streak: newStreak, bonusXP }
        });
      }

      // Vérifier les badges liés aux séries
      await badgeService.checkUserBadgeEligibility(userId);

      return { 
        current: newStreak, 
        longest: newLongest,
        bonusXP,
        maintained: isStreakMaintained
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
          data.points >= l.minPoints && 
          (data.points < l.maxPoints || l.maxPoints === Infinity)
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
      points >= l.minPoints && 
      (points < l.maxPoints || l.maxPoints === Infinity)
    );
    
    if (!currentLevel) return null;

    const nextLevel = GAMIFICATION_LEVELS.find(l => l.level === currentLevel.level + 1);
    if (!nextLevel) return null;

    const pointsInCurrentLevel = points - currentLevel.minPoints;
    const pointsNeededForCurrentLevel = currentLevel.maxPoints === Infinity 
      ? Infinity 
      : currentLevel.maxPoints - currentLevel.minPoints;
    
    return {
      currentLevel,
      nextLevel,
      pointsNeeded: nextLevel.minPoints - points,
      progress: pointsNeededForCurrentLevel === Infinity 
        ? 0 
        : (pointsInCurrentLevel / pointsNeededForCurrentLevel) * 100
    };
  },

  getLevelTitle(level: number) {
    return GAMIFICATION_LEVELS.find(l => l.level === level)?.title || 'Bénéficiaire';
  },

  getPointsForLevel(level: number) {
    return GAMIFICATION_LEVELS.find(l => l.level === level)?.minPoints || 0;
  },

  async awardBadge(userId: string, badgeName: string, badgeDescription: string, badgeRarity: string = 'common') {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();
      
      // Vérifier si l'utilisateur a déjà ce badge
      if (userData.badges && userData.badges.some((b: any) => b.name === badgeName)) {
        return { success: false, message: 'Badge already awarded' };
      }

      const newBadge = {
        name: badgeName,
        description: badgeDescription,
        rarity: badgeRarity,
        awardedAt: Timestamp.now()
      };

      // Ajouter le badge à l'utilisateur
      await updateDoc(userRef, {
        badges: arrayUnion(newBadge)
      });

      // Notifier l'utilisateur
      await notificationService.createNotification({
        userId,
        type: 'achievement',
        title: 'Nouveau badge obtenu !',
        message: `Vous avez obtenu le badge "${badgeName}"`,
        priority: 'medium',
        metadata: { badge: badgeName }
      });

      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'award',
        userId,
        userName: userData.displayName || userData.email,
        userAvatar: userData.avatar || '',
        targetId: userId,
        targetName: userData.displayName || userData.email,
        details: `a obtenu le badge "${badgeName}"`,
        metadata: {
          badgeName,
          badgeRarity: badgeRarity
        }
      });

      return { success: true, badge: newBadge };
    } catch (error) {
      console.error('Error awarding badge:', error);
      throw error;
    }
  },

  async checkAchievements(userId: string) {
    try {
      await badgeService.checkUserBadgeEligibility(userId);
      return { success: true };
    } catch (error) {
      console.error('Error checking achievements:', error);
      throw error;
    }
  },

  // Obtenir tous les badges disponibles pour les niveaux
  getLevelBadges() {
    return GAMIFICATION_LEVELS
      .filter(level => level.badge)
      .map(level => ({
        level: level.level,
        title: level.title,
        badge: level.badge
      }))
      .sort((a, b) => a.level - b.level);
  },
  
  // Initialise les informations de streak pour un utilisateur
  async initializeUserStreak(userId: string) {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        throw new Error('User not found');
      }
      
      const userData = userDoc.data();
      
      // Vérifier si l'utilisateur a déjà des informations de streak
      if (!userData.streak) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Initialiser avec une série de 1 jour
        await updateDoc(userRef, {
          streak: {
            current: 1,
            longest: 1,
            lastActive: today.toISOString()
          }
        });
        
        await activityLogService.createLog({
          type: 'achievement',
          action: 'update',
          userId,
          userName: userData.displayName || userData.email,
          userAvatar: userData.avatar || '',
          targetId: userId,
          targetName: userData.displayName || userData.email,
          details: `a démarré sa première série de présence`,
          metadata: {
            streakDays: 1
          }
        });
        
        return { 
          current: 1, 
          longest: 1,
          bonusXP: 0,
          maintained: false
        };
      }
      
      return userData.streak;
    } catch (error) {
      console.error('Error initializing user streak:', error);
      throw error;
    }
  }
};