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
  arrayUnion,
  arrayRemove,
  Timestamp,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { activityLogService } from './activityLogService';
import { gamificationService } from './gamificationService';
import { notificationService } from './notificationService';

const COLLECTION_NAME = 'careerDevelopment';

export const careerService = {
  async getUserCareerData(userId: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        // Le document existe, retourner les données
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        // Le document n'existe pas, créer un nouveau profil de carrière
        const newCareerProfile = {
          userId,
          goals: {
            shortTerm: [],
            midTerm: [],
            longTerm: []
          },
          skills: {
            current: [],
            desired: []
          },
          trainings: {
            completed: [],
            planned: []
          },
          certifications: {
            completed: [],
            planned: []
          },
          mentorship: {
            mentor: null,
            mentees: []
          },
          evaluations: [],
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        };
        
        await setDoc(docRef, newCareerProfile);
        
        return { id: userId, ...newCareerProfile };
      }
    } catch (error) {
      console.error('Error getting career data:', error);
      throw error;
    }
  },

  async addCareerGoal(userId: string, goalType: 'shortTerm' | 'midTerm' | 'longTerm', content: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        await this.getUserCareerData(userId);
      }
      
      const goalData = {
        content,
        createdAt: Timestamp.now(),
        completed: false
      };
      
      await updateDoc(docRef, {
        [`goals.${goalType}`]: arrayUnion(goalData),
        updatedAt: Timestamp.now()
      });
      
      // Récompenser l'utilisateur pour avoir défini un objectif
      await gamificationService.addXP(userId, 50);
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'create',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: userId,
        targetName: 'Objectif de carrière',
        details: `a défini un nouvel objectif de carrière ${
          goalType === 'shortTerm' ? 'à court terme' :
          goalType === 'midTerm' ? 'à moyen terme' : 'à long terme'
        }`,
        metadata: {
          goalType
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error adding career goal:', error);
      throw error;
    }
  },

  async removeCareerGoal(userId: string, goalType: 'shortTerm' | 'midTerm' | 'longTerm', goalIndex: number) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Career profile not found');
      }
      
      const data = docSnap.data();
      const goals = [...(data.goals[goalType] || [])];
      
      if (goalIndex < 0 || goalIndex >= goals.length) {
        throw new Error('Invalid goal index');
      }
      
      // Retirer l'objectif à l'indice spécifié
      goals.splice(goalIndex, 1);
      
      // Mettre à jour le document
      await updateDoc(docRef, {
        [`goals.${goalType}`]: goals,
        updatedAt: Timestamp.now()
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'delete',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: userId,
        targetName: 'Objectif de carrière',
        details: `a supprimé un objectif de carrière ${
          goalType === 'shortTerm' ? 'à court terme' :
          goalType === 'midTerm' ? 'à moyen terme' : 'à long terme'
        }`,
        metadata: {
          goalType
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error removing career goal:', error);
      throw error;
    }
  },

  async completeCareerGoal(userId: string, goalType: 'shortTerm' | 'midTerm' | 'longTerm', goalIndex: number) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Career profile not found');
      }
      
      const data = docSnap.data();
      const goals = [...(data.goals[goalType] || [])];
      
      if (goalIndex < 0 || goalIndex >= goals.length) {
        throw new Error('Invalid goal index');
      }
      
      // Marquer l'objectif comme complété
      goals[goalIndex] = {
        ...goals[goalIndex],
        completed: true,
        completedAt: Timestamp.now()
      };
      
      // Mettre à jour le document
      await updateDoc(docRef, {
        [`goals.${goalType}`]: goals,
        updatedAt: Timestamp.now()
      });
      
      // Récompenser l'utilisateur
      let xpAmount = 100;
      if (goalType === 'midTerm') xpAmount = 250;
      if (goalType === 'longTerm') xpAmount = 500;
      
      await gamificationService.addXP(userId, xpAmount);
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'update',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: userId,
        targetName: 'Objectif de carrière',
        details: `a accompli un objectif de carrière ${
          goalType === 'shortTerm' ? 'à court terme' :
          goalType === 'midTerm' ? 'à moyen terme' : 'à long terme'
        }`,
        metadata: {
          goalType,
          xpAwarded: xpAmount
        }
      });
      
      return { success: true, xpAwarded: xpAmount };
    } catch (error) {
      console.error('Error completing career goal:', error);
      throw error;
    }
  },

  async addDesiredSkill(userId: string, skillName: string, currentLevel: number, targetLevel: number) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        await this.getUserCareerData(userId);
      }
      
      const skillData = {
        name: skillName,
        currentLevel,
        targetLevel,
        progress: 0,
        addedAt: Timestamp.now()
      };
      
      await updateDoc(docRef, {
        'skills.desired': arrayUnion(skillData),
        updatedAt: Timestamp.now()
      });
      
      // Récompenser l'utilisateur
      await gamificationService.addXP(userId, 25);
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'create',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: userId,
        targetName: 'Compétence',
        details: `a ajouté une nouvelle compétence à développer: "${skillName}"`,
        metadata: {
          skillName,
          currentLevel,
          targetLevel
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error adding desired skill:', error);
      throw error;
    }
  },

  async removeDesiredSkill(userId: string, skillName: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Career profile not found');
      }
      
      const data = docSnap.data();
      const desiredSkills = [...(data.skills?.desired || [])];
      
      // Filtrer la compétence à supprimer
      const updatedSkills = desiredSkills.filter(skill => skill.name !== skillName);
      
      // Mettre à jour le document
      await updateDoc(docRef, {
        'skills.desired': updatedSkills,
        updatedAt: Timestamp.now()
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'delete',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: userId,
        targetName: 'Compétence',
        details: `a supprimé une compétence à développer: "${skillName}"`,
        metadata: {
          skillName
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error removing desired skill:', error);
      throw error;
    }
  },

  async updateSkillProgress(userId: string, skillName: string, newProgress: number) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Career profile not found');
      }
      
      const data = docSnap.data();
      const desiredSkills = [...(data.skills?.desired || [])];
      
      // Trouver la compétence et mettre à jour la progression
      const skillIndex = desiredSkills.findIndex(skill => skill.name === skillName);
      
      if (skillIndex === -1) {
        throw new Error('Skill not found');
      }
      
      // Mettre à jour la progression de la compétence
      desiredSkills[skillIndex] = {
        ...desiredSkills[skillIndex],
        progress: Math.min(100, Math.max(0, newProgress)), // Limiter entre 0 et 100
        updatedAt: Timestamp.now()
      };
      
      // Si la progression atteint 100%, mettre à jour le niveau actuel
      if (newProgress >= 100) {
        desiredSkills[skillIndex].currentLevel = desiredSkills[skillIndex].targetLevel;
        
        // Récompenser l'utilisateur
        await gamificationService.addXP(userId, 100);
        
        await notificationService.createNotification({
          userId,
          type: 'achievement',
          title: 'Compétence maîtrisée !',
          message: `Félicitations! Vous avez atteint votre objectif pour la compétence "${skillName}".`,
          priority: 'medium',
          metadata: {
            skillName,
            targetLevel: desiredSkills[skillIndex].targetLevel
          }
        });
      }
      
      // Mettre à jour le document
      await updateDoc(docRef, {
        'skills.desired': desiredSkills,
        updatedAt: Timestamp.now()
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'update',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: userId,
        targetName: 'Compétence',
        details: `a progressé dans la compétence "${skillName}"`,
        metadata: {
          skillName,
          progress: newProgress
        }
      });
      
      return { success: true, completed: newProgress >= 100 };
    } catch (error) {
      console.error('Error updating skill progress:', error);
      throw error;
    }
  },

  async addPlannedTraining(userId: string, trainingData: {
    name: string;
    provider: string;
    type: string;
    targetDate: string;
    status: string;
  }) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        await this.getUserCareerData(userId);
      }
      
      const training = {
        id: `training_${Date.now()}`,
        ...trainingData,
        createdAt: Timestamp.now(),
        completedAt: null
      };
      
      await updateDoc(docRef, {
        'trainings.planned': arrayUnion(training),
        updatedAt: Timestamp.now()
      });
      
      // Récompenser l'utilisateur
      await gamificationService.addXP(userId, 25);
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'create',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: userId,
        targetName: 'Formation',
        details: `a planifié une nouvelle formation: "${trainingData.name}"`,
        metadata: {
          trainingName: trainingData.name,
          provider: trainingData.provider,
          targetDate: trainingData.targetDate
        }
      });
      
      return { success: true, trainingId: training.id };
    } catch (error) {
      console.error('Error adding planned training:', error);
      throw error;
    }
  },

  async completeTraining(userId: string, trainingId: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);
      
      if (!docSnap.exists()) {
        throw new Error('Career profile not found');
      }
      
      const data = docSnap.data();
      
      // Trouver la formation dans les formations planifiées
      const plannedTrainings = [...(data.trainings?.planned || [])];
      const trainingIndex = plannedTrainings.findIndex(t => t.id === trainingId);
      
      if (trainingIndex === -1) {
        throw new Error('Training not found');
      }
      
      // Récupérer la formation
      const training = plannedTrainings[trainingIndex];
      
      // Supprimer la formation des formations planifiées
      plannedTrainings.splice(trainingIndex, 1);
      
      // Ajouter la formation aux formations complétées
      const completedTraining = {
        ...training,
        completedAt: Timestamp.now(),
        status: 'completed'
      };
      
      // Mettre à jour le document
      await updateDoc(docRef, {
        'trainings.planned': plannedTrainings,
        'trainings.completed': arrayUnion(completedTraining),
        updatedAt: Timestamp.now()
      });
      
      // Récompenser l'utilisateur
      await gamificationService.addXP(userId, 200);
      
      // Créer un notification
      await notificationService.createNotification({
        userId,
        type: 'achievement',
        title: 'Formation complétée !',
        message: `Félicitations! Vous avez terminé la formation "${training.name}".`,
        priority: 'medium',
        metadata: {
          trainingName: training.name,
          provider: training.provider
        }
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'complete',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: userId,
        targetName: 'Formation',
        details: `a terminé la formation: "${training.name}"`,
        metadata: {
          trainingName: training.name,
          provider: training.provider,
          xpAwarded: 200
        }
      });
      
      return { success: true, xpAwarded: 200 };
    } catch (error) {
      console.error('Error completing training:', error);
      throw error;
    }
  },

  async requestMentor(userId: string, mentorId: string) {
    try {
      const docRef = doc(db, COLLECTION_NAME, userId);
      const mentorDocRef = doc(db, COLLECTION_NAME, mentorId);
      
      // Vérifier si les documents existent
      const [userDocSnap, mentorDocSnap] = await Promise.all([
        getDoc(docRef),
        getDoc(mentorDocRef)
      ]);
      
      if (!userDocSnap.exists()) {
        await this.getUserCareerData(userId);
      }
      
      if (!mentorDocSnap.exists()) {
        await this.getUserCareerData(mentorId);
      }
      
      // Mettre à jour le document de l'utilisateur
      await updateDoc(docRef, {
        'mentorship.mentorRequest': mentorId,
        updatedAt: Timestamp.now()
      });
      
      // Créer une notification pour le mentor
      await notificationService.createNotification({
        userId: mentorId,
        type: 'reminder',
        title: 'Demande de mentorat',
        message: `Un utilisateur a demandé votre mentorat.`,
        priority: 'medium',
        metadata: {
          requesterId: userId
        }
      });
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'user',
        action: 'update',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: mentorId,
        targetName: 'Mentorat',
        details: `a demandé un mentorat`,
        metadata: {
          mentorId
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error requesting mentor:', error);
      throw error;
    }
  },

  async acceptMentee(mentorId: string, menteeId: string) {
    try {
      const mentorDocRef = doc(db, COLLECTION_NAME, mentorId);
      const menteeDocRef = doc(db, COLLECTION_NAME, menteeId);
      
      // Mettre à jour le document du mentor
      await updateDoc(mentorDocRef, {
        'mentorship.mentees': arrayUnion(menteeId),
        updatedAt: Timestamp.now()
      });
      
      // Mettre à jour le document du mentoré
      await updateDoc(menteeDocRef, {
        'mentorship.mentor': mentorId,
        'mentorship.mentorRequest': null,
        updatedAt: Timestamp.now()
      });
      
      // Créer une notification pour le mentoré
      await notificationService.createNotification({
        userId: menteeId,
        type: 'reminder',
        title: 'Demande de mentorat acceptée',
        message: `Votre demande de mentorat a été acceptée.`,
        priority: 'medium',
        metadata: {
          mentorId
        }
      });
      
      // Récompenser le mentor
      await gamificationService.addXP(mentorId, 100);
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'user',
        action: 'update',
        userId: mentorId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: menteeId,
        targetName: 'Mentorat',
        details: `a accepté une demande de mentorat`,
        metadata: {
          menteeId
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error accepting mentee:', error);
      throw error;
    }
  },

  async cancelMentorship(userId: string, relationId: string, isMentor: boolean) {
    try {
      if (isMentor) {
        // Cas où l'utilisateur est le mentor
        const mentorDocRef = doc(db, COLLECTION_NAME, userId);
        const menteeDocRef = doc(db, COLLECTION_NAME, relationId);
        
        // Mettre à jour le document du mentor
        await updateDoc(mentorDocRef, {
          'mentorship.mentees': arrayRemove(relationId),
          updatedAt: Timestamp.now()
        });
        
        // Mettre à jour le document du mentoré
        await updateDoc(menteeDocRef, {
          'mentorship.mentor': null,
          updatedAt: Timestamp.now()
        });
        
        // Notifier le mentoré
        await notificationService.createNotification({
          userId: relationId,
          type: 'reminder',
          title: 'Mentorat terminé',
          message: `Votre mentor a mis fin au mentorat.`,
          priority: 'medium'
        });
      } else {
        // Cas où l'utilisateur est le mentoré
        const menteeDocRef = doc(db, COLLECTION_NAME, userId);
        const mentorDocRef = doc(db, COLLECTION_NAME, relationId);
        
        // Mettre à jour le document du mentoré
        await updateDoc(menteeDocRef, {
          'mentorship.mentor': null,
          updatedAt: Timestamp.now()
        });
        
        // Mettre à jour le document du mentor
        await updateDoc(mentorDocRef, {
          'mentorship.mentees': arrayRemove(userId),
          updatedAt: Timestamp.now()
        });
        
        // Notifier le mentor
        await notificationService.createNotification({
          userId: relationId,
          type: 'reminder',
          title: 'Mentorat terminé',
          message: `Un mentoré a mis fin au mentorat.`,
          priority: 'medium'
        });
      }
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'user',
        action: 'update',
        userId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: relationId,
        targetName: 'Mentorat',
        details: `a mis fin à une relation de mentorat`,
        metadata: {
          isMentor
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error canceling mentorship:', error);
      throw error;
    }
  }
};

export default careerService;