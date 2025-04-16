import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import * as authService from '../lib/auth';
import type { UserProfile } from '../types/auth';
import LoadingSpinner from '../components/LoadingSpinner';
import WelcomeBonusModal from '../components/modals/WelcomeBonusModal';
import LevelUpModal from '../components/modals/LevelUpModal';
import { useGamification } from '../hooks/useGamification';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: typeof authService.signIn;
  signUp: typeof authService.signUp;
  signOut: typeof authService.signOut;
  resetPassword: typeof authService.resetPassword;
  hasPermission: typeof authService.hasPermission;
}

interface GamificationContextType {
  levelUpOccurred: boolean;
  levelUpInfo: any;
  clearLevelUpState: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);
export const GamificationContext = createContext<GamificationContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useGamificationContext = () => {
  const context = useContext(GamificationContext);
  if (!context) {
    throw new Error('useGamificationContext must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  
  // Use the gamification hook but with userId directly passed to avoid circular dependency
  const { 
    levelUpOccurred, 
    levelUpInfo, 
    clearLevelUpState 
  } = useGamification(currentUser?.uid);

  console.log('AuthProvider rendered:', { loading, currentUser: currentUser?.email });

  useEffect(() => {
    console.log('Setting up auth listener...');
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      console.log('Auth state changed:', {
        user: user?.email,
        timestamp: new Date().toISOString()
      });
      
      setCurrentUser(user);
      
      if (user) {
        try {
          console.log('Fetching user profile...');
          const profile = await authService.getUserProfile(user.uid);
          console.log('Profile fetched:', profile);
          setUserProfile(profile);
        } catch (error) {
          console.error('Error loading user profile:', error);
          setUserProfile(null);
        }
      } else {
        console.log('No user, clearing profile');
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return () => {
      console.log('Cleaning up auth listener');
      unsubscribe();
    };
  }, []);

  const handleSignIn = async (email: string, password: string) => {
    const { userProfile, isFirstLogin } = await authService.signIn(email, password);
    setUserProfile(userProfile);
    if (isFirstLogin) {
      setShowWelcomeModal(true);
    }
    return userProfile;
  };

  const authValue = {
    currentUser,
    userProfile,
    loading,
    signIn: handleSignIn,
    signUp: authService.signUp,
    signOut: authService.signOut,
    resetPassword: authService.resetPassword,
    hasPermission: authService.hasPermission
  };

  const gamificationValue = {
    levelUpOccurred,
    levelUpInfo,
    clearLevelUpState
  };

  if (loading) {
    console.log('AuthProvider is loading...');
    return <LoadingSpinner />;
  }

  return (
    <AuthContext.Provider value={authValue}>
      <GamificationContext.Provider value={gamificationValue}>
        {children}
        
        {/* Welcome Bonus Modal for first login */}
        {showWelcomeModal && userProfile && (
          <WelcomeBonusModal
            onClose={() => setShowWelcomeModal(false)}
            points={200}
            level={userProfile.level}
          />
        )}
        
        {/* Level Up Modal when user levels up */}
        {levelUpOccurred && levelUpInfo && (
          <LevelUpModal
            onClose={clearLevelUpState}
            previousLevel={levelUpInfo.previousLevel}
            newLevel={levelUpInfo.newLevel}
            newTitle={levelUpInfo.newTitle}
            levelInfo={levelUpInfo.levelInfo}
            receivedBadge={levelUpInfo.receivedBadge}
          />
        )}
      </GamificationContext.Provider>
    </AuthContext.Provider>
  );
};