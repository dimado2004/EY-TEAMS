import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Filter, Search, X, Trash2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import MonthlyCalendar from './calendar/MonthlyCalendar';
import EventForm from './calendar/EventForm';
import type { CalendarEvent } from '../types/calendar';
import { calendarService } from '../services/calendarService';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import { toast } from 'react-hot-toast';

const Calendar: React.FC = () => {
  const { userProfile } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showEventForm, setShowEventForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null);

  // États des filtres
  const [filters, setFilters] = useState({
    type: 'all' as 'all' | 'meeting' | 'deadline' | 'event',
    team: 'all',
    search: ''
  });

  useEffect(() => {
    loadEvents();
  }, [currentDate]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      // Calculer le premier et dernier jour du mois
      const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      // Charger les événements pour le mois en cours
      const data = await calendarService.getEvents(startDate, endDate);
      setEvents(data);
      setError(null);
    } catch (err) {
      console.error('Error loading events:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (eventData: Omit<CalendarEvent, 'id'>) => {
    try {
      setLoading(true);
      await calendarService.createEvent(eventData);
      await loadEvents();
      setShowEventForm(false);
    } catch (err) {
      console.error('Error creating event:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEvent = async (eventId: string, eventData: Partial<CalendarEvent>) => {
    try {
      setLoading(true);
      await calendarService.updateEvent(eventId, eventData);
      await loadEvents();
      setSelectedEvent(null);
    } catch (err) {
      console.error('Error updating event:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEvent = async (event: CalendarEvent) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) {
      return;
    }

    try {
      setLoading(true);
      await calendarService.deleteEvent(event.id);
      setEventToDelete(null);
      toast.success('✨ Événement supprimé avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'événement:', error);
      toast.error('❌ Erreur lors de la suppression de l\'événement');
    } finally {
      setLoading(false);
    }
  };

  const handlePreviousMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  const resetFilters = () => {
    setFilters({
      type: 'all',
      team: 'all',
      search: ''
    });
  };

  // Filtrer les événements
  const filteredEvents = events.filter(event => {
    if (filters.type !== 'all' && event.type !== filters.type) return false;
    if (filters.team !== 'all' && event.teamId !== filters.team) return false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        event.title.toLowerCase().includes(searchLower) ||
        event.description?.toLowerCase().includes(searchLower) ||
        event.location?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  // Calculer les statistiques
  const stats = {
    total: events.length,
    meetings: events.filter(e => e.type === 'meeting').length,
    deadlines: events.filter(e => e.type === 'deadline').length,
    upcoming: events.filter(e => new Date(e.start) > new Date()).length
  };

  if (loading && !events.length) {
    return <LoadingState message="Chargement des événements..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadEvents} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-900 dark:to-indigo-900 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <CalendarIcon className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Calendrier</h2>
              <p className="text-purple-100 dark:text-purple-200">Gérez vos événements et réunions</p>
            </div>
          </div>
          <button
            onClick={() => setShowEventForm(true)}
            className="flex items-center gap-2 bg-white text-purple-600 dark:bg-white/90 dark:text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-50 dark:hover:bg-white/80 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nouvel événement
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="text-lg mb-1">Événements du mois</div>
            <div className="text-3xl font-bold">{stats.total}</div>
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="text-lg mb-1">Réunions</div>
            <div className="text-3xl font-bold">{stats.meetings}</div>
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="text-lg mb-1">Deadlines</div>
            <div className="text-3xl font-bold">{stats.deadlines}</div>
          </div>

          <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
            <div className="text-lg mb-1">À venir</div>
            <div className="text-3xl font-bold">{stats.upcoming}</div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <Filter className="w-4 h-4" />
              Filtres
            </button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Rechercher un événement..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handlePreviousMonth}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h3>
            <button
              onClick={handleNextMonth}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Type d'événement
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    type: e.target.value as typeof filters.type 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">Tous les types</option>
                  <option value="meeting">Réunions</option>
                  <option value="deadline">Deadlines</option>
                  <option value="event">Événements</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Équipe
                </label>
                <select
                  value={filters.team}
                  onChange={(e) => setFilters(prev => ({ ...prev, team: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="all">Toutes les équipes</option>
                  <option value="team1">Équipe 1</option>
                  <option value="team2">Équipe 2</option>
                  <option value="team3">Équipe 3</option>
                </select>
              </div>
            </div>

            {/* Réinitialiser les filtres */}
            {(filters.type !== 'all' || filters.team !== 'all' || filters.search) && (
              <div className="flex justify-end">
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Calendrier */}
      <MonthlyCalendar
        currentDate={currentDate}
        events={filteredEvents}
        onEventClick={setSelectedEvent}
      />

      {/* Modales */}
      {(showEventForm || selectedEvent) && (
        <EventForm
          onClose={() => {
            setShowEventForm(false);
            setSelectedEvent(null);
          }}
          onSubmit={async (eventData) => {
            if (selectedEvent) {
              await handleUpdateEvent(selectedEvent.id, eventData);
            } else {
              await handleCreateEvent(eventData);
            }
          }}
          event={selectedEvent}
        />
      )}

      {/* Modal de confirmation de suppression */}
      {eventToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Confirmer la suppression
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Cette action est irréversible
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300">
                Vous êtes sur le point de supprimer l'événement "{eventToDelete.title}". Cette action ne pourra pas être annulée.
              </p>
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Détails de l'événement :
                </h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>Date : {new Date(eventToDelete.startDate).toLocaleDateString()}</li>
                  <li>Heure : {eventToDelete.startTime} - {eventToDelete.endTime}</li>
                  <li>Lieu : {eventToDelete.location || 'Non spécifié'}</li>
                  <li>Participants : {eventToDelete.participants?.length || 0}</li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-700/30 rounded-b-lg">
              <button
                onClick={() => setEventToDelete(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                onClick={() => handleDeleteEvent(eventToDelete)}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                {loading ? 'Suppression...' : 'Supprimer l\'événement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;