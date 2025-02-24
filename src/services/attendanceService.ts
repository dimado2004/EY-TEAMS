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
  orderBy
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { WeeklySchedule, Absence, AttendanceRecord, WorkMode } from '../types/attendance';
import { notificationService } from './notificationService';

const SCHEDULES_COLLECTION = 'weeklySchedules';
const ABSENCES_COLLECTION = 'absences';
const ATTENDANCE_COLLECTION = 'attendanceRecords';

export const attendanceService = {
  // Gestion du planning hebdomadaire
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

      if (existingSchedule) {
        // Mettre à jour le planning existant
        await updateDoc(doc(db, SCHEDULES_COLLECTION, existingSchedule.id), scheduleData);
        return { id: existingSchedule.id, ...scheduleData };
      } else {
        // Créer un nouveau planning
        const docRef = await addDoc(collection(db, SCHEDULES_COLLECTION), scheduleData);
        return { id: docRef.id, ...scheduleData };
      }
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

  async getTeamAttendance(teamId: string, date: Date) {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const q = query(
        collection(db, ATTENDANCE_COLLECTION),
        where('teamId', '==', teamId),
        where('date', '>=', Timestamp.fromDate(startOfDay)),
        where('date', '<=', Timestamp.fromDate(endOfDay))
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as AttendanceRecord[];
    } catch (error) {
      console.error('Error getting team attendance:', error);
      throw error;
    }
  },

  async submitAbsence(data: {
    userId: string;
    startDate: Date;
    endDate: Date;
    type: Absence['type'];
    reason: string;
    halfDay?: boolean;
    period?: 'morning' | 'afternoon';
  }) {
    try {
      const absenceData = {
        ...data,
        startDate: Timestamp.fromDate(data.startDate),
        endDate: Timestamp.fromDate(data.endDate),
        status: 'pending',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, ABSENCES_COLLECTION), absenceData);
      return { id: docRef.id, ...absenceData };
    } catch (error) {
      console.error('Error submitting absence:', error);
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
  }
};

export default attendanceService;