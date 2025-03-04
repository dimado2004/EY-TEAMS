import React, { useState } from 'react';
import { Calendar, Clock, List } from 'lucide-react';
import AttendanceCalendar from './AttendanceCalendar';
import AbsenceManagementTab from './AbsenceManagementTab';

interface AbsenceTabsProps {
  selectedWeek: Date;
  onWeekChange: (date: Date) => void;
  users: any[];
  weeklySchedules: any[];
  attendanceRecords: any[];
  onEditSchedule: () => void;
}

const AbsenceTabs: React.FC<AbsenceTabsProps> = ({
  selectedWeek,
  onWeekChange,
  users,
  weeklySchedules,
  attendanceRecords,
  onEditSchedule
}) => {
  const [activeTab, setActiveTab] = useState<'calendar' | 'management'>('calendar');

  return (
    <div className="space-y-4">
      {/* Navigation des onglets */}
      <div className="flex gap-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-1">
        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'calendar'
              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Calendrier</span>
        </button>
        <button
          onClick={() => setActiveTab('management')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            activeTab === 'management'
              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
        >
          <List className="w-4 h-4" />
          <span>Gestion des absences</span>
        </button>
      </div>

      {/* Contenu des onglets */}
      {activeTab === 'calendar' ? (
        <AttendanceCalendar
          selectedWeek={selectedWeek}
          onWeekChange={onWeekChange}
          users={users}
          weeklySchedules={weeklySchedules}
          attendanceRecords={attendanceRecords}
          onEditSchedule={onEditSchedule}
        />
      ) : (
        <AbsenceManagementTab />
      )}
    </div>
  );
};

export default AbsenceTabs;