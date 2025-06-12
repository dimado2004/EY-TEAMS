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
  where,
  Timestamp,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { WellnessSurvey, WellnessResource, WellnessStats, WellnessEvent } from '../types/wellness';
import type { CalendarEvent } from '../types/calendar';
import { activityLogService } from './activityLogService';
import { gamificationService } from './gamificationService';
import { notificationService } from './notificationService';

const SURVEYS_COLLECTION = 'wellnessSurveys';
const RESOURCES_COLLECTION = 'wellnessResources';
const EVENTS_COLLECTION = 'wellnessEvents';

export const wellnessService = {
  // Sondages
  async submitSurvey(data: Omit<WellnessSurvey, 'id' | 'date'>) {
    try {
      const surveyData = {
        ...data,
        date: Timestamp.now()
      };

      // Vérifier si l'utilisateur a déjà soumis un sondage aujourd'hui
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const existingQuery = query(
        collection(db, SURVEYS_COLLECTION),
        where('employeeId', '==', data.employeeId),
        where('date', '>=', today),
        where('date', '<', tomorrow)
      );

      const existingSnapshot = await getDocs(existingQuery);
      if (!existingSnapshot.empty) {
        throw new Error('Vous avez déjà soumis un sondage aujourd\'hui');
      }

      const docRef = await addDoc(collection(db, SURVEYS_COLLECTION), surveyData);
      
      // Récompenser l'utilisateur pour avoir complété le sondage
      await gamificationService.addXP(data.employeeId, 25);
      
      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'achievement',
        action: 'create',
        userId: data.employeeId,
        userName: 'Utilisateur', // À adapter selon votre contexte
        userAvatar: '',
        targetId: docRef.id,
        targetName: 'Sondage bien-être',
        details: 'a complété un sondage de bien-être',
        metadata: {
          workloadSatisfaction: data.responses.workloadSatisfaction,
          stressLevel: data.responses.stressLevel,
          xpAwarded: 25
        }
      });
      
      return { id: docRef.id, ...surveyData };
    } catch (error) {
      console.error('Error submitting wellness survey:', error);
      throw error;
    }
  },

  async getUserSurveys(userId: string) {
    try {
      const q = query(
        collection(db, SURVEYS_COLLECTION),
        where('employeeId', '==', userId),
        orderBy('date', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as WellnessSurvey[];
    } catch (error) {
      console.error('Error getting user surveys:', error);
      throw error;
    }
  },

  async getRecentSurvey(userId: string) {
    try {
      const q = query(
        collection(db, SURVEYS_COLLECTION),
        where('employeeId', '==', userId),
        orderBy('date', 'desc'),
        limit(1)
      );
      
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      
      const doc = snapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      } as WellnessSurvey;
    } catch (error) {
      console.error('Error getting recent survey:', error);
      throw error;
    }
  },

  // Statistiques
  async getUserStats(userId: string): Promise<WellnessStats> {
    try {
      // Récupérer les sondages de l'utilisateur
      const surveys = await this.getUserSurveys(userId);
      
      if (surveys.length === 0) {
        return {
          averageScores: {
            workloadSatisfaction: 0,
            stressLevel: 0,
            teamSatisfaction: 0,
            workLifeBalance: 0,
            motivation: 0
          },
          trends: {
            weekly: {
              direction: 'stable',
              percentage: 0
            },
            monthly: {
              direction: 'stable',
              percentage: 0
            }
          },
          recommendations: [],
          wellnessScore: 0
        };
      }
      
      // Calculer les moyennes
      const averages = {
        workloadSatisfaction: average(surveys.map(s => s.responses.workloadSatisfaction)),
        stressLevel: average(surveys.map(s => s.responses.stressLevel)),
        teamSatisfaction: average(surveys.map(s => s.responses.teamSatisfaction)),
        workLifeBalance: average(surveys.map(s => s.responses.workLifeBalance)),
        motivation: average(surveys.map(s => s.responses.motivation))
      };
      
      // Calculer le score global (inverser le stress level, car un niveau de stress bas est positif)
      const wellnessScore = (
        averages.workloadSatisfaction + 
        (10 - averages.stressLevel) + 
        averages.teamSatisfaction + 
        averages.workLifeBalance + 
        averages.motivation
      ) / 5;
      
      // Calculer les tendances
      const trends = calculateTrends(surveys);
      
      // Générer des recommandations
      const recommendations = generateRecommendations(averages);
      
      return {
        averageScores: averages,
        trends,
        recommendations,
        wellnessScore
      };
    } catch (error) {
      console.error('Error getting user wellness stats:', error);
      throw error;
    }
  },

  // Ressources
  async getAllResources(): Promise<WellnessResource[]> {
    const querySnapshot = await getDocs(collection(db, RESOURCES_COLLECTION));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as WellnessResource[];
  },

  async getResourcesByCategory(category: string) {
    try {
      const q = query(
        collection(db, RESOURCES_COLLECTION),
        where('category', '==', category),
        orderBy('updatedAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as WellnessResource[];
    } catch (error) {
      console.error('Error getting category resources:', error);
      throw error;
    }
  },

  async addResource(resourceData: Omit<WellnessResource, 'id' | 'createdAt' | 'updatedAt'>): Promise<WellnessResource> {
    const docRef = await addDoc(collection(db, RESOURCES_COLLECTION), {
      ...resourceData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    const newDoc = await getDoc(docRef);
    return {
      id: docRef.id,
      ...newDoc.data()
    } as WellnessResource;
  },

  async updateResource(id: string, updates: Partial<WellnessResource>): Promise<WellnessResource> {
    const docRef = doc(db, RESOURCES_COLLECTION, id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });

    const updatedDoc = await getDoc(docRef);
    return {
      id,
      ...updatedDoc.data()
    } as WellnessResource;
  },

  async deleteResource(id: string): Promise<void> {
    await deleteDoc(doc(db, RESOURCES_COLLECTION, id));
  },

  // Événements
  async getAllEvents() {
    try {
      const q = query(
        collection(db, EVENTS_COLLECTION),
        where('date', '>=', Timestamp.now()),
        orderBy('date', 'asc')
      );
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as WellnessEvent[];
    } catch (error) {
      console.error('Error getting wellness events:', error);
      throw error;
    }
  },

  async registerForEvent(eventId: string, userId: string) {
    try {
      const eventRef = doc(db, EVENTS_COLLECTION, eventId);
      const event = await getDoc(eventRef);
      
      if (!event.exists()) {
        throw new Error('Event not found');
      }
      
      const eventData = event.data() as WellnessEvent;
      
      // Vérifier si l'utilisateur est déjà inscrit
      if (eventData.participants.includes(userId)) {
        throw new Error('Vous êtes déjà inscrit à cet événement');
      }
      
      // Vérifier s'il y a une limite de participants
      if (eventData.maxParticipants && eventData.participants.length >= eventData.maxParticipants) {
        throw new Error('Cet événement a atteint le nombre maximum de participants');
      }
      
      // Ajouter l'utilisateur à la liste des participants
      await updateDoc(eventRef, {
        participants: [...eventData.participants, userId]
      });
      
      // Récompenser l'utilisateur
      await gamificationService.addXP(userId, 15);
      
      // Créer une notification
      await notificationService.createNotification({
        userId,
        type: 'reminder',
        title: 'Inscription confirmée',
        message: `Vous êtes maintenant inscrit à l'événement "${eventData.title}"`,
        priority: 'medium',
        metadata: {
          eventId,
          eventDate: eventData.date
        }
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error registering for event:', error);
      throw error;
    }
  },

  async unregisterFromEvent(eventId: string, userId: string) {
    try {
      const eventRef = doc(db, EVENTS_COLLECTION, eventId);
      const event = await getDoc(eventRef);
      
      if (!event.exists()) {
        throw new Error('Event not found');
      }
      
      const eventData = event.data() as WellnessEvent;
      
      // Vérifier si l'utilisateur est inscrit
      if (!eventData.participants.includes(userId)) {
        throw new Error('Vous n\'êtes pas inscrit à cet événement');
      }
      
      // Supprimer l'utilisateur de la liste des participants
      await updateDoc(eventRef, {
        participants: eventData.participants.filter(id => id !== userId)
      });
      
      return { success: true };
    } catch (error) {
      console.error('Error unregistering from event:', error);
      throw error;
    }
  },

  // Méthodes pour les recommandations internes
  getDefaultResources() {
    return [
      {
        id: 'resource1',
        title: 'Gestion du stress au quotidien',
        description: 'Apprenez des techniques simples pour gérer le stress en milieu professionnel',
        category: 'stress',
        content: 'Le stress est une réaction naturelle...',
        tags: ['stress', 'relaxation', 'mindfulness'],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      },
      {
        id: 'resource2',
        title: 'Équilibre travail-vie personnelle',
        description: 'Conseils pour maintenir un équilibre sain entre votre vie professionnelle et personnelle',
        category: 'work-life-balance',
        url: 'https://www.healthline.com/health/work-life-balance',
        tags: ['équilibre', 'bien-être', 'productivité'],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      },
      {
        id: 'resource3',
        title: 'Prévention du burnout',
        description: 'Reconnaître les signes avant-coureurs et prévenir l\'épuisement professionnel',
        category: 'burnout-prevention',
        url: 'https://www.verywellmind.com/burnout-symptoms-and-prevention-4157177',
        tags: ['burnout', 'santé mentale', 'prévention'],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      },
      {
        id: 'resource4',
        title: 'Exercices de cohésion d\'équipe',
        description: 'Activités pour renforcer les liens entre collègues',
        category: 'team-building',
        content: 'La cohésion d\'équipe est essentielle...',
        tags: ['équipe', 'collaboration', 'communication'],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      },
      {
        id: 'resource5',
        title: 'Posture et ergonomie au bureau',
        description: 'Améliorez votre confort et prévenez les troubles musculosquelettiques',
        category: 'physical-health',
        url: 'https://www.mayoclinic.org/healthy-lifestyle/adult-health/in-depth/office-ergonomics/art-20046169',
        tags: ['ergonomie', 'posture', 'santé physique'],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      }
    ] as WellnessResource[];
  },

  async syncCalendarEvent(calendarEvent: CalendarEvent): Promise<void> {
    try {
      // Convertir l'événement du calendrier en événement de bien-être
      const wellnessEvent: Omit<WellnessEvent, 'id'> = {
        title: calendarEvent.title,
        description: calendarEvent.description || '',
        date: Timestamp.fromDate(calendarEvent.start),
        location: calendarEvent.location || '',
        category: 'activity', // Par défaut, on considère que c'est une activité
        organizer: calendarEvent.teamId || '',
        participants: calendarEvent.attendees || [],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      // Vérifier si un événement de bien-être correspondant existe déjà
      const q = query(
        collection(db, EVENTS_COLLECTION),
        where('title', '==', calendarEvent.title),
        where('date', '==', Timestamp.fromDate(calendarEvent.start))
      );

      const existingEvents = await getDocs(q);

      if (existingEvents.empty) {
        // Créer un nouvel événement de bien-être
        await addDoc(collection(db, EVENTS_COLLECTION), wellnessEvent);
      } else {
        // Mettre à jour l'événement existant
        const existingEvent = existingEvents.docs[0];
        await updateDoc(doc(db, EVENTS_COLLECTION, existingEvent.id), {
          ...wellnessEvent,
          updatedAt: Timestamp.now()
        });
      }
    } catch (error) {
      console.error('Error syncing calendar event to wellness:', error);
      throw error;
    }
  },

  async deleteWellnessEventFromCalendarEvent(calendarEvent: CalendarEvent): Promise<void> {
    try {
      // Trouver l'événement de bien-être correspondant
      const q = query(
        collection(db, EVENTS_COLLECTION),
        where('title', '==', calendarEvent.title),
        where('date', '==', Timestamp.fromDate(calendarEvent.start))
      );

      const existingEvents = await getDocs(q);

      if (!existingEvents.empty) {
        // Supprimer l'événement de bien-être
        await deleteDoc(doc(db, EVENTS_COLLECTION, existingEvents.docs[0].id));
      }
    } catch (error) {
      console.error('Error deleting wellness event:', error);
      throw error;
    }
  }
};

// Fonctions utilitaires
function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function calculateTrends(surveys: WellnessSurvey[]) {
  if (surveys.length < 2) {
    return {
      weekly: { direction: 'stable' as const, percentage: 0 },
      monthly: { direction: 'stable' as const, percentage: 0 }
    };
  }
  
  const sortedSurveys = [...surveys].sort((a, b) => 
    b.date.seconds - a.date.seconds
  );
  
  const latestSurvey = sortedSurveys[0];
  const latestScore = calculateSurveyScore(latestSurvey);
  
  // Tendance hebdomadaire
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  const weekSurvey = sortedSurveys.find(s => 
    s.date.seconds < oneWeekAgo.getTime() / 1000
  );
  
  let weeklyTrend = {
    direction: 'stable' as 'up' | 'down' | 'stable',
    percentage: 0
  };
  
  if (weekSurvey) {
    const weekScore = calculateSurveyScore(weekSurvey);
    const weekChange = ((latestScore - weekScore) / weekScore) * 100;
    
    weeklyTrend = {
      direction: weekChange > 1 ? 'up' : weekChange < -1 ? 'down' : 'stable',
      percentage: Math.abs(weekChange)
    };
  }
  
  // Tendance mensuelle
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
  
  const monthSurvey = sortedSurveys.find(s => 
    s.date.seconds < oneMonthAgo.getTime() / 1000
  );
  
  let monthlyTrend = {
    direction: 'stable' as 'up' | 'down' | 'stable',
    percentage: 0
  };
  
  if (monthSurvey) {
    const monthScore = calculateSurveyScore(monthSurvey);
    const monthChange = ((latestScore - monthScore) / monthScore) * 100;
    
    monthlyTrend = {
      direction: monthChange > 1 ? 'up' : monthChange < -1 ? 'down' : 'stable',
      percentage: Math.abs(monthChange)
    };
  }
  
  return {
    weekly: weeklyTrend,
    monthly: monthlyTrend
  };
}

function calculateSurveyScore(survey: WellnessSurvey): number {
  const { workloadSatisfaction, stressLevel, teamSatisfaction, workLifeBalance, motivation } = survey.responses;
  // Inverser le stress car un niveau élevé est négatif
  return (workloadSatisfaction + (10 - stressLevel) + teamSatisfaction + workLifeBalance + motivation) / 5;
}

function generateRecommendations(averages: {
  workloadSatisfaction: number;
  stressLevel: number;
  teamSatisfaction: number;
  workLifeBalance: number;
  motivation: number;
}): string[] {
  const recommendations: string[] = [];
  
  // Vérifier le niveau de stress
  if (averages.stressLevel > 7) {
    recommendations.push('Votre niveau de stress est élevé. Envisagez de prendre des pauses régulières et d\'essayer des techniques de relaxation.');
  }
  
  // Vérifier l'équilibre travail-vie personnelle
  if (averages.workLifeBalance < 5) {
    recommendations.push('Votre équilibre travail-vie personnelle semble compromis. Essayez de définir des limites claires entre le travail et votre vie personnelle.');
  }
  
  // Vérifier la satisfaction de l'équipe
  if (averages.teamSatisfaction < 6) {
    recommendations.push('Votre satisfaction d\'équipe est basse. Envisagez d\'organiser des activités de team building ou de discuter ouvertement avec vos collègues.');
  }
  
  // Vérifier la motivation
  if (averages.motivation < 5) {
    recommendations.push('Votre motivation semble faible. Fixez-vous des objectifs atteignables et célébrez vos victoires, même petites.');
  }
  
  // Vérifier la satisfaction de la charge de travail
  if (averages.workloadSatisfaction < 5) {
    recommendations.push('Vous semblez insatisfait de votre charge de travail. Discutez avec votre responsable de la possibilité de réorganiser vos tâches.');
  }
  
  // Si tout va bien
  if (recommendations.length === 0) {
    recommendations.push('Vos indicateurs de bien-être sont bons. Continuez vos bonnes pratiques!');
  }
  
  return recommendations;
}

export default wellnessService;