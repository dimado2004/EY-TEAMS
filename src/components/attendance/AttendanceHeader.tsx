import React from 'react';
import { Calendar, Clock } from 'lucide-react';

interface AttendanceHeaderProps {
  onShowScheduleForm: () => void;
  onShowAbsenceForm: () => void;
  onResetWeek: () => void;
}

const AttendanceHeader: React.FC<AttendanceHeaderProps> = ({
  onShowScheduleForm,
  onShowAbsenceForm,
  onResetWeek
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div className="flex items-center gap-3">
        <Calendar className="w-6 sm:w-8 h-6 sm:h-8 shrink-0" />
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">Planning des présences</h2>
          <p className="text-sm sm:text-base text-blue-100 dark:text-blue-200">Gérez les présences et le télétravail</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={onResetWeek}
          className="flex items-center gap-1 sm:gap-2 bg-white/10 dark:bg-white/5 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-white/20 dark:hover:bg-white/10 transition-colors text-sm sm:text-base"
        >
          <Calendar className="w-4 h-4" />
          <span className="hidden sm:inline">Semaine en cours</span>
          <span className="sm:hidden">Aujourd'hui</span>
        </button>
        <button
          onClick={onShowScheduleForm}
          className="flex items-center gap-1 sm:gap-2 bg-white text-blue-600 dark:bg-white/90 dark:text-blue-700 px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-white/80 transition-colors text-sm sm:text-base"
        >
          <Calendar className="w-4 h-4" />
          <span className="hidden sm:inline">Planning hebdo</span>
          <span className="sm:hidden">Planning</span>
        </button>
        <button
          onClick={onShowAbsenceForm}
          className="flex items-center gap-1 sm:gap-2 bg-white/10 dark:bg-white/5 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-white/20 dark:hover:bg-white/10 transition-colors text-sm sm:text-base"
        >
          <Clock className="w-4 h-4" />
          <span>Absence</span>
        </button>
      </div>
    </div>
  );
};

export default AttendanceHeader;