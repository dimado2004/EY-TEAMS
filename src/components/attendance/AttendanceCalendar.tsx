import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { TeamMember } from '../../types/team';
import type { AttendanceRecord, WeeklySchedule } from '../../types/attendance';
import { attendanceService } from '../../services/attendanceService';
import { useAuth } from '../../contexts/AuthContext';
import LoadingState from '../LoadingState';
import ErrorState from '../ErrorState';
import WeekNavigation from './calendar/WeekNavigation';
import CalendarHeader from './calendar/CalendarHeader';
import CalendarBody from './calendar/CalendarBody';
import WeeklyScheduleForm from './WeeklyScheduleForm';

interface AttendanceCalendarProps {
  selectedWeek: Date;
  onWeekChange: (date: Date) => void;
  teamMembers: TeamMember[];
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  selectedWeek,
  onWeekChange,
  teamMembers
}) => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [weeklySchedules, setWeeklySchedules] = useState<WeeklySchedule[]>([]);
  const [showScheduleForm, setShowScheduleForm] = useState(false);

  // Générer les dates de la semaine
  const getWeekDates = (date: Date) => {
    const week = [];
    const start = new Date(date);
    start.setDate(start.getDate() - start.getDay() + 1); // Lundi

    for (let i = 0; i < 5; i++) { // Lundi à Vendredi
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      week.push(day);
    }
    return week;
  };

  const weekDates = getWeekDates(selectedWeek);

  useEffect(() => {
    if (teamMembers.length > 0) {
      loadAttendanceData();
    }
  }, [selectedWeek, teamMembers]);

  const loadAttendanceData = async () => {
    try {
      setLoading(true);
      const startDate = weekDates[0];
      const endDate = weekDates[weekDates.length - 1];
      endDate.setHours(23, 59, 59, 999);

      // Charger les plannings hebdomadaires et les présences pour tous les membres
      const schedules = await Promise.all(
        teamMembers.map(member =>
          attendanceService.getWeeklySchedule(member.id, startDate)
        )
      );

      const records = await Promise.all(
        teamMembers.map(member =>
          attendanceService.getTeamAttendance(member.id, startDate)
        )
      );

      setWeeklySchedules(schedules.filter(Boolean) as WeeklySchedule[]);
      setAttendanceRecords(records.flat());
      setError(null);
    } catch (err) {
      console.error('Error loading attendance data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleSubmit = async (schedule: WeeklySchedule) => {
    if (!currentUser) return;
    
    try {
      await attendanceService.submitWeeklySchedule(
        schedule.userId || currentUser.uid,
        new Date(schedule.weekStartDate.seconds * 1000),
        new Date(schedule.weekEndDate.seconds * 1000),
        schedule.schedule
      );
      await loadAttendanceData();
      setShowScheduleForm(false);
    } catch (err) {
      console.error('Error submitting schedule:', err);
      setError(err as Error);
    }
  };

  if (loading && !attendanceRecords.length) {
    return <LoadingState message="Chargement du planning..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadAttendanceData} />;
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <WeekNavigation
        selectedWeek={selectedWeek}
        onWeekChange={onWeekChange}
        weekDates={weekDates}
      />

      <div className="overflow-x-auto">
        <table className="w-full">
          <CalendarHeader weekDates={weekDates} />
          <CalendarBody
            teamMembers={teamMembers}
            weekDates={weekDates}
            weeklySchedules={weeklySchedules}
            attendanceRecords={attendanceRecords}
            onEditSchedule={() => setShowScheduleForm(true)}
          />
        </table>
      </div>

      {showScheduleForm && (
        <WeeklyScheduleForm
          onClose={() => setShowScheduleForm(false)}
          onSubmit={handleScheduleSubmit}
          selectedWeek={selectedWeek}
          teamMembers={teamMembers}
        />
      )}
    </div>
  );
};

export default AttendanceCalendar;