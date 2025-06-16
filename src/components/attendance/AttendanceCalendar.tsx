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
        currentDate={selectedWeek}
        onPreviousWeek={() => onWeekChange(new Date(selectedWeek.setDate(selectedWeek.getDate() - 7)))}
        onNextWeek={() => onWeekChange(new Date(selectedWeek.setDate(selectedWeek.getDate() + 7)))}
        onResetWeek={() => onWeekChange(new Date())}
      />

      <div className="overflow-x-auto">
        <div className="min-w-[320px] md:min-w-[600px] lg:min-w-[1024px] xl:min-w-[1280px] p-4">
          <table className="w-full text-sm md:text-base">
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
    </div>
  );
};

export default AttendanceCalendar;