import { 
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  getDocs,
  where,
  Timestamp,
  orderBy,
  getDoc
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { WeeklySchedule, Absence, AttendanceRecord, WorkMode } from '../types/attendance';
import { notificationService } from './notificationService';
import { activityLogService } from './activityLogService';
import { gamificationService } from './gamificationService';

const SCHEDULES_COLLECTION = 'weeklySchedules';
const ABSENCES_COLLECTION = 'absences';
const ATTENDANCE_COLLECTION = 'attendanceRecords';
const SCHEDULE_SUBMISSION_XP = 200;

// Service de gestion des plannings hebdomadaires
const scheduleService = {
  async submitWeeklySchedule(
    userId: string, 
    startDate: Date, 
    endDate: Date, 
    schedule: WeeklySchedule['schedule']
  ) {
    try {
      // Vérifier si un planning existe déjà pour cette semaine
      const existingSchedule = await this.getWeeklySchedule(userId, startDate);
      
      const scheduleData = {
        userId,
        weekStartDate: Timestamp.fromDate(startDate),
        weekEndDate: Timestamp.fromDate(endDate),
        schedule,
        updatedAt: Timestamp.now()
      };

      let result;
      if (existingSchedule) {
        // Mettre à jour le planning existant
        await updateDoc(doc(db, SCHEDULES_COLLECTION, existingSchedule.id), scheduleData);
        result = { id: existingSchedule.id, ...scheduleData };
      } else {
        // Créer un nouveau planning
        const docRef = await addDoc(collection(db, SCHEDULES_COLLECTION), {
          ...scheduleData,
          createdAt: Timestamp.now()
        });
        result = { id: docRef.id, ...scheduleData };

        // Ajouter les points XP et créer une notification
        const xpResult = await gamificationService.addXP(userId, SCHEDULE_SUBMISSION_XP);
        
        await notificationService.createNotification({
          userId,
          type: 'achievement',
          title: 'Planning soumis !',
          message: `Vous avez gagné ${SCHEDULE_SUBMISSION_XP} XP pour avoir soumis votre planning hebdomadaire.`,
          priority: 'medium',
          metadata: {
            xp: SCHEDULE_SUBMISSION_XP,
            newLevel: xpResult.newLevel,
            newTitle: xpResult.title
          }
        });
      }

      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'attendance',
        action: existingSchedule ? 'update' : 'create',
        userId,
        userName: 'Utilisateur', // À adapter selon votre logique
        userAvatar: '',
        targetId: result.id,
        targetName: 'Planning hebdomadaire',
        details: "Mise à jour du planning hebdomadaire du " + startDate.toLocaleDateString() + " au " + endDate.toLocaleDateString(),
        metadata: {
          schedule
        }
      });

      return result;
    } catch (error) {
      console.error('Error submitting weekly schedule:', error);
      throw error;
    }
  },

  async getWeeklySchedule(userId: string, weekStartDate: Date) {
    try {
      const startOfWeek = new Date(weekStartDate);
      startOfWeek.setHours(0, 0, 0, 0);
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1); // Lundi

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 6); // Dimanche
      endOfWeek.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, SCHEDULES_COLLECTION),
        where('userId', '==', userId),
        where('weekStartDate', '>=', Timestamp.fromDate(startOfWeek)),
        where('weekStartDate', '<=', Timestamp.fromDate(endOfWeek))
      );
      
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      
      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() } as WeeklySchedule;
    } catch (error) {
      console.error('Error getting weekly schedule:', error);
      throw error;
    }
  },

  async getTeamSchedules(teamId: string, startDate: Date, endDate: Date) {
    try {
      const q = query(
        collection(db, SCHEDULES_COLLECTION),
        where('teamId', '==', teamId),
        where('weekStartDate', '>=', Timestamp.fromDate(startDate)),
        where('weekEndDate', '<=', Timestamp.fromDate(endDate)),
        orderBy('weekStartDate', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as WeeklySchedule[];
    } catch (error) {
      console.error('Error getting team schedules:', error);
      throw error;
    }
  }
};

// Service de gestion des absences
const absenceService = {
  async submitAbsence(data: {
    userId: string;
    startDate: Timestamp;
    endDate: Timestamp;
    type: Absence['type'];
    reason: string;
    halfDay?: boolean;
    period?: 'morning' | 'afternoon';
  }) {
    try {
      const absenceData = {
        ...data,
        status: 'pending',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, ABSENCES_COLLECTION), absenceData);

      // Créer une notification pour les managers
      await notificationService.createNotification({
        userId: data.userId,
        type: 'reminder',
        title: "Nouvelle demande d'absence",
        message: "Une nouvelle absence a été déclarée du " + data.startDate.toDate().toLocaleDateString() + " au " + data.endDate.toDate().toLocaleDateString(),
        priority: 'medium'
      });

      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'attendance',
        action: 'create',
        userId: data.userId,
        userName: 'Utilisateur', // À adapter selon votre logique
        userAvatar: '',
        targetId: docRef.id,
        targetName: 'Absence',
        details: "Déclaration d'absence du " + data.startDate.toDate().toLocaleDateString() + " au " + data.endDate.toDate().toLocaleDateString(),
        metadata: {
          type: data.type,
          halfDay: data.halfDay,
          period: data.period
        }
      });

      return { id: docRef.id, ...absenceData };
    } catch (error) {
      console.error('Error submitting absence:', error);
      throw error;
    }
  },

  async updateAbsenceStatus(absenceId: string, status: 'approved' | 'rejected', managerId: string) {
    try {
      const absenceRef = doc(db, ABSENCES_COLLECTION, absenceId);
      const absenceSnap = await getDoc(absenceRef);
      if (!absenceSnap.exists()) {
        throw new Error('Absence not found');
      }
      const absence = absenceSnap.data() as Absence;

      await updateDoc(absenceRef, {
        status,
        managerId,
        updatedAt: Timestamp.now()
      });

      // Créer une notification pour l'utilisateur
      await notificationService.createNotification({
        userId: absence.userId,
        type: 'reminder',
        title: status === 'approved' ? 'Absence approuvée' : 'Absence refusée',
        message: "Votre demande d'absence du " + absence.startDate.toDate().toLocaleDateString() + " au " + absence.endDate.toDate().toLocaleDateString() + " a été " + (status === 'approved' ? 'approuvée' : 'refusée'),
        priority: 'high'
      });

      // Créer un log d'activité
      await activityLogService.createLog({
        type: 'attendance',
        action: status === 'approved' ? 'approve' : 'reject',
        userId: managerId,
        userName: 'Manager', // À adapter selon votre logique
        userAvatar: '',
        targetId: absenceId,
        targetName: 'Absence',
        details: status === 'approved' ? "Approbation d'une demande d'absence" : "Refus d'une demande d'absence",
        metadata: {
          userId: absence.userId,
          type: absence.type,
          startDate: absence.startDate,
          endDate: absence.endDate
        }
      });

      return { id: absenceId, status };
    } catch (error) {
      console.error('Error updating absence status:', error);
      throw error;
    }
  },

  async getUserAbsences(userId: string, startDate: Date, endDate: Date) {
    try {
      const q = query(
        collection(db, ABSENCES_COLLECTION),
        where('userId', '==', userId),
        where('startDate', '>=', Timestamp.fromDate(startDate)),
        where('endDate', '<=', Timestamp.fromDate(endDate)),
        orderBy('startDate', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Absence[];
    } catch (error) {
      console.error('Error getting user absences:', error);
      throw error;
    }
  },

  async getAllAbsences(filters?: {
    status?: Absence['status'];
    type?: Absence['type'];
    startDate?: Date;
    endDate?: Date;
  }) {
    try {
      let q = query(
        collection(db, ABSENCES_COLLECTION),
        orderBy('createdAt', 'desc')
      );

      if (filters?.status) {
        q = query(q, where('status', '==', filters.status));
      }
      if (filters?.type) {
        q = query(q, where('type', '==', filters.type));
      }
      if (filters?.startDate) {
        q = query(q, where('startDate', '>=', Timestamp.fromDate(filters.startDate)));
      }
      if (filters?.endDate) {
        q = query(q, where('endDate', '<=', Timestamp.fromDate(filters.endDate)));
      }

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Absence[];
    } catch (error) {
      console.error('Error getting all absences:', error);
      throw error;
    }
  }
};

// Service de gestion des présences
const recordService = {
  async recordAttendance(userId: string, date: Date, mode: WorkMode) {
    try {
      const recordData = {
        userId,
        date: Timestamp.fromDate(date),
        mode,
        checkinTime: Timestamp.now(),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, ATTENDANCE_COLLECTION), recordData);
      return { id: docRef.id, ...recordData };
    } catch (error) {
      console.error('Error recording attendance:', error);
      throw error;
    }
  },

  async updateAttendance(recordId: string, updates: Partial<AttendanceRecord>) {
    try {
      const updateData = {
        ...updates,
        updatedAt: Timestamp.now()
      };

      await updateDoc(doc(db, ATTENDANCE_COLLECTION, recordId), updateData);
    } catch (error) {
      console.error('Error updating attendance:', error);
      throw error;
    }
  },

  async getAttendanceRecords(userId: string, startDate: Date, endDate: Date) {
    try {
      const q = query(
        collection(db, ATTENDANCE_COLLECTION),
        where('userId', '==', userId),
        where('date', '>=', Timestamp.fromDate(startDate)),
        where('date', '<=', Timestamp.fromDate(endDate)),
        orderBy('date', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as AttendanceRecord[];
    } catch (error) {
      console.error('Error getting attendance records:', error);
      throw error;
    }
  }
};

// Service principal qui expose les sous-services
export const attendanceService = {
  schedule: scheduleService,
  absence: absenceService,
  record: recordService
};

export default attendanceService;