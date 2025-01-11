import { auth, db } from './firebase';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { UserProfile, UserRole } from '../types/auth';

export const signUp = async (
  email: string,
  password: string,
  role: UserRole = 'viewer'
): Promise<UserProfile> => {
  console.log('Attempting sign up:', { email, role });
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    console.log('User created:', user.email);
    
    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email!,
      role,
      permissions: ['view_projects', 'view_analytics'],
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      isActive: true
    };

    await setDoc(doc(db, 'users', user.uid), userProfile);
    console.log('User profile created');
    return userProfile;
  } catch (error: any) {
    console.error('Error during sign up:', error);
    throw new Error(error.message);
  }
};

export const signIn = async (
  email: string,
  password: string
): Promise<UserProfile> => {
  console.log('Attempting sign in:', { email });
  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    console.log('User signed in:', user.email);
    
    const userProfile = await getUserProfile(user.uid);
    
    await setDoc(
      doc(db, 'users', user.uid),
      { lastLogin: new Date().toISOString() },
      { merge: true }
    );

    return userProfile;
  } catch (error: any) {
    console.error('Error during sign in:', error);
    throw new Error(error.message);
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfile> => {
  console.log('Fetching user profile:', uid);
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (!userDoc.exists()) {
      console.error('User profile not found');
      throw new Error('User profile not found');
    }
    console.log('Profile found:', userDoc.data());
    return userDoc.data() as UserProfile;
  } catch (error: any) {
    console.error('Error loading user profile:', error);
    throw new Error('Failed to load user profile');
  }
};

export const signOut = async (): Promise<void> => {
  console.log('Attempting sign out');
  try {
    await firebaseSignOut(auth);
    console.log('User signed out');
  } catch (error: any) {
    console.error('Error during sign out:', error);
    throw new Error(error.message);
  }
};

export const resetPassword = async (email: string): Promise<void> => {
  console.log('Attempting password reset:', email);
  try {
    await sendPasswordResetEmail(auth, email);
    console.log('Password reset email sent');
  } catch (error: any) {
    console.error('Error during password reset:', error);
    throw new Error(error.message);
  }
};

export const hasPermission = (
  userProfile: UserProfile | null,
  permission: string
): boolean => {
  if (!userProfile) return false;
  return userProfile.permissions.includes(permission) || userProfile.role === 'admin';
};