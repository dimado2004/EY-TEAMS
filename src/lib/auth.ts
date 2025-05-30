import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore'; // AJOUTÉ: updateDoc
import { auth, db } from './firebase';
import type { UserProfile, UserRole } from '../types/auth';
import { ROLE_PERMISSIONS } from '../types/auth'; // AJOUTÉ: Importe ROLE_PERMISSIONS
import type { TeamMember } from '../types/team';
import { teamService } from '../services/teamService';
import { gamificationService } from '../services/gamificationService';

const WELCOME_BONUS_XP = 200;

export const signUp = async (
  email: string,
  password: string,
  displayName: string,
  role: UserRole = 'viewer'
): Promise<UserProfile> => {
  console.log('Attempting sign up:', { email, displayName, role });
  try {
    // Créer l'utilisateur dans Firebase Auth
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    console.log('User created:', user.email);
    
    // Vérifier si un membre existe déjà avec cet email
    const membersQuery = query(
      collection(db, 'teamMembers'),
      where('email', '==', email)
    );
    const memberSnapshot = await getDocs(membersQuery);
    let linkedMemberId: string | undefined;

    if (!memberSnapshot.empty) {
      // Un membre existe déjà, on récupère son ID
      const existingMember = memberSnapshot.docs[0];
      linkedMemberId = existingMember.id;
      
      // Mettre à jour le membre avec l'ID de l'utilisateur
      await teamService.updateMember(existingMember.id, {
        linkedUserId: user.uid
      });
    } else {
      // Créer un nouveau membre
      const newMember: Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'> = {
        name: displayName,
        email: email,
        role: 'member',
        avatar: '',
        level: 1,
        points: WELCOME_BONUS_XP,
        badges: ['Bénéficiaire'], // Badge par défaut
        skills: [],
        linkedUserId: user.uid
      };

      const createdMember = await teamService.createMember(newMember);
      linkedMemberId = createdMember.id;
    }
    
    // Définir les permissions par défaut basées sur le rôle
    const defaultPermissions = ROLE_PERMISSIONS[role] || []; // S'assurer que le rôle existe dans ROLE_PERMISSIONS
    
    // Créer le profil utilisateur avec les points de bonus
    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email!,
      displayName,
      role,
      permissions: defaultPermissions as string[], // Utilise les permissions par défaut
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      isActive: true,
      level: 1,
      points: WELCOME_BONUS_XP,
      badges: ['Bénéficiaire'],
      skills: [],
      linkedMemberId
    };

    // Sauvegarder le profil dans Firestore
    await setDoc(doc(db, 'users', user.uid), userProfile);
    console.log('User profile created with linked member:', linkedMemberId);
    
    return userProfile;
  } catch (error: any) {
    console.error('Error during sign up:', error);
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('Cette adresse email est déjà utilisée');
    }
    if (error.code === 'auth/invalid-email') {
      throw new Error('Adresse email invalide');
    }
    if (error.code === 'auth/operation-not-allowed') {
      throw new Error('La création de compte est temporairement désactivée');
    }
    if (error.code === 'auth/weak-password') {
      throw new Error('Le mot de passe est trop faible');
    }
    throw new Error('Erreur lors de la création du compte');
  }
};

export const signIn = async (
  email: string,
  password: string
): Promise<{ userProfile: UserProfile; isFirstLogin: boolean }> => {
  console.log('Attempting sign in:', { email });
  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    console.log('User signed in:', user.email);
    
    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);
    const userProfile = userDoc.data() as UserProfile;
    
    // Vérifier si c'est la première connexion
    const isFirstLogin = !userProfile.lastLogin || userProfile.lastLogin === userProfile.createdAt;
    
    // Mettre à jour la dernière connexion
    await setDoc(
      userRef,
      { lastLogin: new Date().toISOString() },
      { merge: true }
    );

    return { userProfile, isFirstLogin };
  } catch (error: any) {
    console.error('Error during sign in:', error);
    if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
      throw new Error('Email ou mot de passe incorrect');
    }
    if (error.code === 'auth/too-many-requests') {
      throw new Error('Trop de tentatives de connexion. Veuillez réessayer plus tard.');
    }
    throw new Error('Erreur lors de la connexion');
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfile> => {
  console.log('Fetching user profile:', uid);
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (!userDoc.exists()) {
      console.error('User profile not found');
      throw new Error('Profil utilisateur introuvable');
    }
    console.log('Profile found:', userDoc.data());
    return userDoc.data() as UserProfile;
  } catch (error: any) {
    console.error('Error loading user profile:', error);
    throw new Error('Erreur lors du chargement du profil');
  }
};

// NOUVELLE FONCTION: Mettre à jour le profil utilisateur
export const updateUserProfile = async (uid: string, updates: Partial<UserProfile>): Promise<UserProfile> => {
  console.log('Attempting to update user profile:', uid, updates);
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      throw new Error('Profil utilisateur introuvable');
    }
    const currentUserProfile = userSnap.data() as UserProfile;

    const dataToUpdate: Partial<UserProfile> = {
      ...updates,
      updatedAt: new Date().toISOString()
    };

    // Si le rôle est mis à jour, mettez à jour les permissions en fonction du rôle
    // Sauf si les permissions sont explicitement passées dans 'updates'
    if (updates.role && updates.role !== currentUserProfile.role && !updates.permissions) {
      const newRolePermissions = ROLE_PERMISSIONS[updates.role as UserRole];
      if (newRolePermissions) {
        dataToUpdate.permissions = newRolePermissions as string[];
      } else {
        dataToUpdate.permissions = [];
      }
    }
    // Si les permissions sont explicitement passées, elles écrasent celles du rôle (comportement souhaité)
    if (updates.permissions !== undefined) { // Utilisez !== undefined pour permettre de passer un tableau vide
        dataToUpdate.permissions = updates.permissions;
    }

    await updateDoc(userRef, dataToUpdate);
    
    // Récupérer le profil mis à jour pour le retourner
    const updatedUserSnap = await getDoc(userRef);
    if (!updatedUserSnap.exists()) {
        throw new Error('Failed to retrieve updated user profile.');
    }
    return updatedUserSnap.data() as UserProfile;

  } catch (error: any) {
    console.error('Error updating user profile:', error);
    throw new Error('Erreur lors de la mise à jour du profil utilisateur');
  }
};


export const signOut = async (): Promise<void> => {
  console.log('Attempting sign out');
  try {
    await firebaseSignOut(auth);
    console.log('User signed out');
  } catch (error: any) {
    console.error('Error during sign out:', error);
    throw new Error('Erreur lors de la déconnexion');
  }
};

export const resetPassword = async (email: string): Promise<void> => {
  console.log('Attempting password reset:', email);
  try {
    await sendPasswordResetEmail(auth, email);
    console.log('Password reset email sent');
  } catch (error: any) {
    console.error('Error during password reset:', error);
    if (error.code === 'auth/user-not-found') {
      throw new Error('Aucun compte associé à cette adresse email');
    }
    throw new Error('Erreur lors de la réinitialisation du mot de passe');
  }
};

export const hasPermission = (
  userProfile: UserProfile | null,
  permission: string
): boolean => {
  if (!userProfile) return false;
  return userProfile.permissions.includes(permission) || 
         userProfile.role === 'admin' || 
         userProfile.role === 'superadmin';
};