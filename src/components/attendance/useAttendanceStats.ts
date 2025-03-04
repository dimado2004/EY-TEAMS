import { useState, useMemo } from 'react';
import type { UserProfile } from '../../types/auth';
import type { WeeklySchedule, AttendanceRecord } from '../../types/attendance';

export const useAttendanceStats = (
  users: UserProfile[],
  weeklySchedules: WeeklySchedule[],
  attendanceRecords: AttendanceRecord[]
) => {
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Récupérer les enregistrements d'aujourd'hui
    const todayRecords = attendanceRecords.filter(record => {
      const recordDate = new Date(record.date.seconds * 1000);
      return recordDate.toDateString() === today.toDateString();
    });

    // Récupérer les plannings de la semaine en cours
    const currentWeekSchedules = weeklySchedules.filter(schedule => {
      const scheduleStart = new Date(schedule.weekStartDate.seconds * 1000);
      const scheduleEnd = new Date(schedule.weekEndDate.seconds * 1000);
      return today >= scheduleStart && today <= scheduleEnd;
    });

    // Initialiser les compteurs
    const stats = {
      total: users.length,
      office: 0,
      remote: 0,
      absent: 0,
      upcomingAbsences: 0
    };

    // Obtenir le jour de la semaine (0 = dimanche, 1 = lundi, etc.)
    const dayOfWeek = today.getDay();
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const today_key = days[dayOfWeek];

    // Compter les présences d'aujourd'hui
    users.forEach(user => {
      // D'abord vérifier les enregistrements du jour
      const todayRecord = todayRecords.find(record => record.userId === user.uid);
      
      if (todayRecord) {
        if (todayRecord.mode === 'office') stats.office++;
        else if (todayRecord.mode === 'remote') stats.remote++;
        else if (todayRecord.mode === 'off') stats.absent++;
      } else {
        // Si pas d'enregistrement, utiliser le planning hebdomadaire
        const userSchedule = currentWeekSchedules.find(schedule => schedule.userId === user.uid);
        
        if (userSchedule && userSchedule.schedule[today_key]) {
          if (userSchedule.schedule[today_key] === 'office') stats.office++;
          else if (userSchedule.schedule[today_key] === 'remote') stats.remote++;
          else if (userSchedule.schedule[today_key] === 'off') stats.absent++;
        }
      }
    });

    // Calculer les absences à venir
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    stats.upcomingAbsences = currentWeekSchedules.reduce((count, schedule) => {
      return count + Object.values(schedule.schedule).filter(mode => mode === 'off').length;
    }, 0);

    return stats;
  }, [users, weeklySchedules, attendanceRecords]);

  return {
    stats,
    showInfoTooltip,
    setShowInfoTooltip
  };
};