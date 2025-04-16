import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { gamificationService } from '../services/gamificationService';
import type { GamificationProfile } from '../types/gamification';

export function useGamification(userId?: string | null) {
  const [profile, setProfile] = useState<GamificationProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [levelUpOccurred, setLevelUpOccurred] = useState(false);
  const [levelUpInfo, setLevelUpInfo] = useState<any>(null);
  const [isStreakInitialized, setIsStreakInitialized] = useState(false);

  useEffect(() => {
    if (userId) {
      loadProfile(userId);
    }
  }, [userId]);

  const loadProfile = async (uid: string) => {
    try {
      setLoading(true);
      const userRef = doc(db, 'users', uid);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        
        // Si l'utilisateur n'a pas encore de série, l'initialiser
        if (!data.streak && !isStreakInitialized) {
          await gamificationService.initializeUserStreak(uid);
          setIsStreakInitialized(true);
        }
        
        setProfile({
          userId: uid,
          level: data.level || 1,
          xp: data.points || 0,
          nextLevelXp: 0, // This would need to be calculated
          badges: data.badges || [],
          achievements: [],
          streak: data.streak || { current: 0, longest: 0, lastActive: '' },
          leaderboard: []
        });
      }
      
      setError(null);
    } catch (err) {
      console.error('Error loading gamification profile:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const addXP = async (uid: string, amount: number) => {
    try {
      const result = await gamificationService.addXP(uid, amount);
      
      // Check if level up occurred
      if (result.levelUpOccurred) {
        setLevelUpOccurred(true);
        setLevelUpInfo({
          previousLevel: result.newLevel - 1,
          newLevel: result.newLevel,
          newTitle: result.title,
          levelInfo: GAMIFICATION_LEVELS.find(l => l.level === result.newLevel),
          receivedBadge: result.receivedBadge
        });
      }
      
      if (uid) {
        await loadProfile(uid); // Recharger le profil pour avoir les données à jour
      }
      return result;
    } catch (err) {
      console.error('Error adding XP:', err);
      throw err;
    }
  };

  const updateStreak = async (uid: string) => {
    if (!uid) return null;
    
    try {
      const result = await gamificationService.updateStreak(uid);
      if (uid) {
        await loadProfile(uid);
      }
      return result;
    } catch (err) {
      console.error('Error updating streak:', err);
      throw err;
    }
  };

  const initializeStreak = async (uid: string) => {
    if (!uid) return null;
    
    try {
      const result = await gamificationService.initializeUserStreak(uid);
      if (uid) {
        await loadProfile(uid);
      }
      return result;
    } catch (err) {
      console.error('Error initializing streak:', err);
      throw err;
    }
  };

  const awardBadge = async (uid: string, badge: string, description: string, rarity: string = 'common') => {
    if (!uid) return;
    try {
      const result = await gamificationService.awardBadge(uid, badge, description, rarity);
      if (uid) {
        await loadProfile(uid);
      }
      return result;
    } catch (err) {
      console.error('Error awarding badge:', err);
      throw err;
    }
  };

  const checkAchievements = async (uid: string) => {
    if (!uid) return;
    try {
      await gamificationService.checkAchievements(uid);
      if (uid) {
        await loadProfile(uid);
      }
    } catch (err) {
      console.error('Error checking achievements:', err);
      throw err;
    }
  };

  const clearLevelUpState = () => {
    setLevelUpOccurred(false);
    setLevelUpInfo(null);
  };

  return {
    profile,
    loading,
    error,
    addXP,
    awardBadge,
    updateStreak,
    initializeStreak,
    checkAchievements,
    refresh: loadProfile,
    levelUpOccurred,
    levelUpInfo,
    clearLevelUpState
  };
}

// Import for accessing level data
import { GAMIFICATION_LEVELS } from '../types/gamification';