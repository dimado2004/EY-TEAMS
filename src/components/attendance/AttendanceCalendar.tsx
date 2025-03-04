import React from 'react';
import type { UserProfile } from '../../types/auth';
import type { AttendanceRecord, WeeklySchedule } from '../../types/attendance';
import WeekNavigation from './calendar/WeekNavigation';
import CalendarHeader from './calendar/CalendarHeader';
import CalendarBody from './calendar/CalendarBody';

interface AttendanceCalendarProps {
  selectedWeek: Date;
  onWeekChange: (date: Date) => void;
  users: UserProfile[];
  weeklySchedules?: WeeklySchedule[];
  attendanceRecords?: AttendanceRecord[];
  onEditSchedule?: () => void;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  selectedWeek,
  onWeekChange,
  users,
  weeklySchedules = [],
  attendanceRecords = [],
  onEditSchedule
}) => {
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

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <WeekNavigation
        selectedWeek={selectedWeek}
        onWeekChange={onWeekChange}
        weekDates={weekDates}
      />

      <div className="overflow-x-auto">
        <table className="w-full">
          <CalendarHeader weekDates={weekDates} />
          <CalendarBody
            users={users}
            weekDates={weekDates}
            weeklySchedules={weeklySchedules}
            attendanceRecords={attendanceRecords}
            onEditSchedule={onEditSchedule}
          />
        </table>
      </div>
    </div>
  );
};

export default AttendanceCalendar;