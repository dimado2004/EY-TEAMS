import React from 'react';
import type { CalendarEvent } from '../../types/calendar';

interface MonthlyCalendarProps {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
}

const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  currentDate,
  events,
  onEventClick
}) => {
  // Obtenir les jours du mois
  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];

    // Ajouter les jours du mois précédent pour compléter la première semaine
    let firstDayOfWeek = firstDay.getDay() || 7; // 0 = dimanche, on veut 7
    firstDayOfWeek--; // Convertir en 0-6 où 0 = lundi
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = new Date(year, month, -i);
      days.push({ date: day, isCurrentMonth: false });
    }

    // Ajouter les jours du mois en cours
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const day = new Date(year, month, i);
      days.push({ date: day, isCurrentMonth: true });
    }

    // Ajouter les jours du mois suivant pour compléter la dernière semaine
    const lastDayOfWeek = lastDay.getDay() || 7;
    for (let i = 1; i <= 7 - lastDayOfWeek; i++) {
      const day = new Date(year, month + 1, i);
      days.push({ date: day, isCurrentMonth: false });
    }

    return days;
  };

  const days = getDaysInMonth();

  // Obtenir les événements pour une date donnée
  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const getEventClasses = (event: CalendarEvent) => {
    let baseClasses = 'w-full text-left px-2 py-1 rounded text-xs truncate flex items-center gap-1 ';
    
    // Couleur de base selon le type
    const typeClasses = {
      meeting: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      deadline: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      event: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
    };

    // Modificateur selon le statut
    if (event.status === 'completed') {
      baseClasses += ' opacity-75';
    }

    return `${baseClasses} ${typeClasses[event.type]}`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      {/* En-tête des jours de la semaine */}
      <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => (
          <div
            key={day}
            className="py-2 text-center text-sm font-medium text-gray-500 dark:text-gray-400"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Grille des jours */}
      <div className="grid grid-cols-7">
        {days.map(({ date, isCurrentMonth }, index) => {
          const dayEvents = getEventsForDate(date);
          const isToday = date.toDateString() === new Date().toDateString();

          return (
            <div
              key={index}
              className={`min-h-[120px] p-2 border-r border-b border-gray-200 dark:border-gray-700 ${
                !isCurrentMonth ? 'bg-gray-50 dark:bg-gray-800/50' : ''
              }`}
            >
              <div className={`text-right mb-2 ${
                isToday
                  ? 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full w-7 h-7 flex items-center justify-center ml-auto'
                  : isCurrentMonth
                  ? 'text-gray-900 dark:text-white'
                  : 'text-gray-400 dark:text-gray-500'
              }`}>
                {date.getDate()}
              </div>

              <div className="space-y-1">
                {dayEvents.map((event) => (
                  <button
                    key={event.id}
                    onClick={() => onEventClick(event)}
                    className={getEventClasses(event)}
                  >
                    {event.status === 'completed' && (
                      <span className="w-2 h-2 rounded-full bg-green-500 dark:bg-green-400 flex-shrink-0" />
                    )}
                    <span className={event.status === 'completed' ? 'line-through' : ''}>
                      {event.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MonthlyCalendar;