import React from 'react';
import { Edit2 } from 'lucide-react';
import type { UserProfile } from '../../../types/auth';
import type { AttendanceRecord, WeeklySchedule } from '../../../types/attendance';
import AttendanceCell from './AttendanceCell';
import UserInfo from './UserInfo';
import { useAuth } from '../../../contexts/AuthContext';

interface CalendarBodyProps {
  users: UserProfile[];
  weekDates: Date[];
  weeklySchedules: WeeklySchedule[];
  attendanceRecords: AttendanceRecord[];
  onEditSchedule?: () => void;
}

const CalendarBody: React.FC<CalendarBodyProps> = ({
  users,
  weekDates,
  weeklySchedules,
  attendanceRecords,
  onEditSchedule
}) => {
  const { currentUser } = useAuth();

  const getUserSchedule = (userId: string, date: Date) => {
    // Trouver le planning hebdomadaire de l'utilisateur
    const schedule = weeklySchedules.find(s => 
      s.userId === userId && 
      new Date(s.weekStartDate.seconds * 1000).toDateString() === weekDates[0].toDateString()
    );

    if (!schedule) return 'undefined';

    // Obtenir le jour de la semaine (0 = dimanche, 1 = lundi, etc.)
    const dayOfWeek = date.getDay();
    
    // Convertir en jours du planning (monday, tuesday, etc.)
    const days: Record<number, keyof WeeklySchedule['schedule']> = {
      1: 'monday',
      2: 'tuesday',
      3: 'wednesday',
      4: 'thursday',
      5: 'friday'
    };

    // Si c'est le weekend ou un jour invalide, retourner undefined
    if (!days[dayOfWeek]) return 'undefined';

    // Retourner le mode de travail pour ce jour
    return schedule.schedule[days[dayOfWeek]];
  };

  const getUserAttendance = (userId: string, date: Date) => {
    // D'abord vérifier les présences enregistrées
    const record = attendanceRecords.find(r => 
      r.userId === userId && 
      new Date(r.date.seconds * 1000).toDateString() === date.toDateString()
    );
    if (record) return record.mode;

    // Sinon, vérifier le planning hebdomadaire
    return getUserSchedule(userId, date);
  };

  return (
    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
      {users.map((user) => {
        const isCurrentUser = user.uid === currentUser?.uid;
        
        return (
          <tr 
            key={user.uid}
            className={`${isCurrentUser ? 'bg-blue-50/30 dark:bg-blue-900/20' : 'dark:bg-gray-800'}`}
          >
            <td className="py-3 px-4 sticky left-0 bg-white dark:bg-gray-800 z-10">
              <div className="flex items-center justify-between">
                <UserInfo user={user} />
                {isCurrentUser && onEditSchedule && (
                  <button
                    onClick={onEditSchedule}
                    className="ml-4 p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg transition-colors"
                    title="Modifier mon planning"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </td>
            {weekDates.map((date) => (
              <td key={date.toISOString()} className="py-3 px-4">
                <AttendanceCell status={getUserAttendance(user.uid, date)} />
              </td>
            ))}
          </tr>
        );
      })}
    </tbody>
  );
};

export default CalendarBody;