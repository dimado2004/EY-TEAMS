import React from 'react';
import { Calendar as CalendarIcon, Clock, Users } from 'lucide-react';

const Calendar: React.FC = () => {
  const events = [
    {
      id: '1',
      title: 'Daily Standup',
      start: '09:00',
      end: '09:30',
      attendees: ['Sarah Johnson', 'Michael Chen', 'Emma Wilson'],
      type: 'meeting'
    },
    {
      id: '2',
      title: 'Sprint Planning',
      start: '10:00',
      end: '11:30',
      attendees: ['Team A', 'Team B'],
      type: 'planning'
    },
    {
      id: '3',
      title: 'Client Meeting',
      start: '14:00',
      end: '15:00',
      attendees: ['Sarah Johnson', 'Client'],
      type: 'client'
    }
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <CalendarIcon className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Calendrier</h2>
              <p className="text-blue-100">Gérez vos événements et réunions</p>
            </div>
          </div>
          <button className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors">
            + Nouvel événement
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Aujourd'hui</div>
            <div className="text-3xl font-bold">{events.length} événements</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">Cette semaine</div>
            <div className="text-3xl font-bold">12 événements</div>
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-lg mb-1">À venir</div>
            <div className="text-3xl font-bold">5 événements</div>
          </div>
        </div>
      </div>

      {/* Calendrier */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Mars 2024</h3>
          <div className="flex gap-2">
            <button className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-lg">
              Aujourd'hui
            </button>
            <button className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-lg">
              &lt;
            </button>
            <button className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded-lg">
              &gt;
            </button>
          </div>
        </div>

        {/* Liste des événements */}
        <div className="space-y-4">
          {events.map((event) => (
            <div 
              key={event.id}
              className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-shrink-0 w-16 text-center">
                <div className="text-sm font-medium text-gray-900">{event.start}</div>
                <div className="text-xs text-gray-500">{event.end}</div>
              </div>

              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{event.title}</h4>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{event.start} - {event.end}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{event.attendees.length} participants</span>
                  </div>
                </div>
              </div>

              <span className={`px-2 py-1 rounded-full text-xs ${
                event.type === 'meeting' ? 'bg-blue-100 text-blue-800' :
                event.type === 'planning' ? 'bg-purple-100 text-purple-800' :
                'bg-green-100 text-green-800'
              }`}>
                {event.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Calendar;