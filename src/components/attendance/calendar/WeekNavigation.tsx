import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface WeekNavigationProps {
  selectedWeek: Date;
  onWeekChange: (date: Date) => void;
  weekDates: Date[];
}

const WeekNavigation: React.FC<WeekNavigationProps> = ({
  selectedWeek,
  onWeekChange,
  weekDates
}) => {
  const previousWeek = () => {
    const newDate = new Date(selectedWeek);
    newDate.setDate(newDate.getDate() - 7);
    onWeekChange(newDate);
  };

  const nextWeek = () => {
    const newDate = new Date(selectedWeek);
    newDate.setDate(newDate.getDate() + 7);
    onWeekChange(newDate);
  };

  return (
    <div className="p-4 border-b border-gray-200 flex justify-between items-center">
      <button
        onClick={previousWeek}
        className="p-2 hover:bg-gray-100 rounded-lg"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <h3 className="text-lg font-medium text-gray-900">
        Semaine du {weekDates[0].toLocaleDateString()} au {weekDates[4].toLocaleDateString()}
      </h3>
      <button
        onClick={nextWeek}
        className="p-2 hover:bg-gray-100 rounded-lg"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};

export default WeekNavigation;