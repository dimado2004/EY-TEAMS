import React from 'react';

interface CalendarHeaderProps {
  weekDates: Date[];
}

const CalendarHeader: React.FC<CalendarHeaderProps> = ({ weekDates }) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('fr-FR', { 
      weekday: 'short', 
      day: 'numeric',
      month: 'short'
    }).format(date);
  };

  return (
    <thead>
      <tr className="bg-gray-50 dark:bg-gray-800">
        <th className="py-3 px-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400 w-[200px] sticky left-0 bg-gray-50 dark:bg-gray-800 z-10">
          Membre
        </th>
        {weekDates.map((date) => (
          <th
            key={date.toISOString()}
            className="py-3 px-4 text-left text-sm font-medium text-gray-500 dark:text-gray-400 min-w-[120px]"
          >
            {formatDate(date)}
          </th>
        ))}
      </tr>
    </thead>
  );
};

export default CalendarHeader;