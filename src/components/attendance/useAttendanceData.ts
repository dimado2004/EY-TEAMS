import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { UserProfile } from '../../types/auth';
import type { WeeklySchedule, AttendanceRecord } from '../../types/attendance';

export const useAttendanceData = (selectedWeek: Date) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [weeklySchedules, setWeeklySchedules] = useState<WeeklySchedule[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    loadData();
  }, [selectedWeek]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Charger tous les utilisateurs
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersData = usersSnapshot.docs.map(doc => ({
        ...doc.data(),
        uid: doc.id
      })) as UserProfile[];
      
      // Charger tous les plannings pour la semaine sélectionnée
      const startOfWeek = new Date(selectedWeek);
      startOfWeek.setHours(0, 0, 0, 0);
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1); // Lundi

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 6); // Dimanche
      
      const schedulesQuery = query(
        collection(db, 'weeklySchedules'),
        where('weekStartDate', '>=', startOfWeek),
        where('weekStartDate', '<=', endOfWeek)
      );
      
      const schedulesSnapshot = await getDocs(schedulesQuery);
      const schedulesData = schedulesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as WeeklySchedule[];

      // Charger les enregistrements de présence
      const recordsQuery = query(
        collection(db, 'attendanceRecords'),
        where('date', '>=', startOfWeek),
        where('date', '<=', endOfWeek)
      );
      
      const recordsSnapshot = await getDocs(recordsQuery);
      const recordsData = recordsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as AttendanceRecord[];

      setUsers(usersData);
      setWeeklySchedules(schedulesData);
      setAttendanceRecords(recordsData);
      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    users,
    weeklySchedules,
    attendanceRecords,
    loadData
  };
};