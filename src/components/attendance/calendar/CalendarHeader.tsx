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
        <th className="py-4 px-6 text-left text-sm font-medium text-gray-500 dark:text-gray-400 w-48">
          Membre
        </th>
        {weekDates.map((date) => (
          <th
            key={date.toISOString()}
            className="py-4 px-6 text-left text-sm font-medium text-gray-500 dark:text-gray-400"
          >
            {formatDate(date)}
          </th>
        ))}
      </tr>
    </thead>
  );
};

export default CalendarHeader;