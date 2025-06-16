import React from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { format, isValid } from 'date-fns';
import { fr } from 'date-fns/locale';

interface WeekNavigationProps {
  currentDate: Date;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
  onResetWeek: () => void;
}

const WeekNavigation: React.FC<WeekNavigationProps> = ({
  currentDate,
  onPreviousWeek,
  onNextWeek,
  onResetWeek
}) => {
  // Vérifier si la date est valide
  if (!isValid(currentDate)) {
    console.error('Invalid date provided to WeekNavigation:', currentDate);
    return null;
  }

  const formattedDate = format(currentDate, 'MMMM yyyy', { locale: fr });

  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <button
          onClick={onPreviousWeek}
          className="p-1.5 sm:p-2 hover:bg-white/10 rounded-lg transition-colors"
          aria-label="Semaine précédente"
        >
          <ChevronLeft className="w-4 sm:w-5 h-4 sm:h-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm sm:text-base font-medium capitalize">{formattedDate}</span>
          <button
            onClick={onResetWeek}
            className="flex items-center gap-1 sm:gap-2 bg-white/10 hover:bg-white/20 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm transition-colors"
          >
            <Calendar className="w-3 sm:w-4 h-3 sm:h-4" />
            <span className="hidden sm:inline">Aujourd'hui</span>
          </button>
        </div>
        <button
          onClick={onNextWeek}
          className="p-1.5 sm:p-2 hover:bg-white/10 rounded-lg transition-colors"
          aria-label="Semaine suivante"
        >
          <ChevronRight className="w-4 sm:w-5 h-4 sm:h-5" />
        </button>
      </div>
    </div>
  );
};

export default WeekNavigation;