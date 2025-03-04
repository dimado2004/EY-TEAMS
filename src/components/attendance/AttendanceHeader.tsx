import React from 'react';
import { Calendar, Clock, Plus } from 'lucide-react';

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
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <Calendar className="w-8 h-8" />
        <div>
          <h2 className="text-2xl font-bold">Planning des présences</h2>
          <p className="text-blue-100 dark:text-blue-200">Gérez les présences et le télétravail de l'équipe</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onResetWeek}
          className="flex items-center gap-2 bg-white/10 dark:bg-white/5 text-white px-4 py-2 rounded-lg hover:bg-white/20 dark:hover:bg-white/10 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          Semaine en cours
        </button>
        <button
          onClick={onShowScheduleForm}
          className="flex items-center gap-2 bg-white text-blue-600 dark:bg-white/90 dark:text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-white/80 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          Planning hebdo
        </button>
        <button
          onClick={onShowAbsenceForm}
          className="flex items-center gap-2 bg-white/10 dark:bg-white/5 text-white px-4 py-2 rounded-lg hover:bg-white/20 dark:hover:bg-white/10 transition-colors"
        >
          <Clock className="w-4 h-4" />
          Absence
        </button>
      </div>
    </div>
  );
};

export default AttendanceHeader;