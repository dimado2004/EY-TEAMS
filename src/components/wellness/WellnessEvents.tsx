import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, UserPlus, Users, Map, X } from 'lucide-react';
import type { WellnessEvent } from '../../types/wellness';
import type { Timestamp } from 'firebase/firestore';
import { wellnessService } from '../../services/wellnessService';
import { toastService } from '../../services/toastService';
import LoadingState from '../LoadingState';
import ErrorState from '../ErrorState';

interface WellnessEventsProps {
  employeeId: string;
}

const WellnessEvents: React.FC<WellnessEventsProps> = ({ employeeId }) => {
  const [events, setEvents] = useState<WellnessEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [registering, setRegistering] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  
  useEffect(() => {
    loadEvents();
  }, []);
  
  const loadEvents = async () => {
    try {
      setLoading(true);
      const eventsData = await wellnessService.getAllEvents();
      
      // Trier les événements par date
      const sortedEvents = eventsData.sort((a, b) => {
        const dateA = new Date(a.date.seconds * 1000);
        const dateB = new Date(b.date.seconds * 1000);
        return dateA.getTime() - dateB.getTime();
      });
      
      setEvents(sortedEvents);
      setError(null);
    } catch (err) {
      console.error('Error loading wellness events:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRegisterForEvent = async (eventId: string) => {
    try {
      setRegistering(eventId);
      await wellnessService.registerForEvent(eventId, employeeId);
      await loadEvents();
      toastService.success('Inscription réussie !');
    } catch (err) {
      console.error('Error registering for event:', err);
      toastService.error((err as Error).message);
    } finally {
      setRegistering(null);
    }
  };
  
  const confirmUnregister = (eventId: string) => {
    setSelectedEventId(eventId);
    setShowConfirmModal(true);
  };
  
  const handleUnregisterFromEvent = async () => {
    if (!selectedEventId) return;
    
    try {
      setRegistering(selectedEventId);
      await wellnessService.unregisterFromEvent(selectedEventId, employeeId);
      await loadEvents();
      toastService.success('Désinscription effectuée');
    } catch (err) {
      console.error('Error unregistering from event:', err);
      toastService.error((err as Error).message);
    } finally {
      setRegistering(null);
      setShowConfirmModal(false);
      setSelectedEventId(null);
    }
  };
  
  const isUserRegistered = (event: WellnessEvent) => {
    return event.participants.includes(employeeId);
  };
  
  const formatEventDate = (timestamp: Timestamp) => {
    const date = new Date(timestamp.seconds * 1000);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };
  
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'workshop':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300';
      case 'activity':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'challenge':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300';
      case 'training':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  if (loading) {
    return <LoadingState message="Chargement des événements de bien-être..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadEvents} />;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
          <CalendarIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          Événements bien-être et activités à venir
        </h3>
        
        {events.length === 0 ? (
          <div className="text-center py-12">
            <CalendarIcon className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Aucun événement à venir</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div
                key={event.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden flex flex-col"
              >
                {/* Image d'événement (si disponible) */}
                {event.imageUrl && (
                  <div className="h-40 overflow-hidden">
                    <img
                      src={event.imageUrl}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white text-lg">{event.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(event.category)}`}>
                      {event.category}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-1 line-clamp-2">
                    {event.description}
                  </p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <CalendarIcon className="w-4 h-4" />
                      <span>{formatEventDate(event.date)}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Map className="w-4 h-4" />
                      <span>{event.location || 'Lieu à définir'}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Users className="w-4 h-4" />
                      <span>{event.participants.length} participant{event.participants.length !== 1 ? 's' : ''}</span>
                      {event.maxParticipants && (
                        <span>/ {event.maxParticipants}</span>
                      )}
                    </div>
                  </div>
                  
                  {isUserRegistered(event) ? (
                    <button
                      onClick={() => confirmUnregister(event.id)}
                      disabled={registering === event.id}
                      className="mt-auto w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-50"
                    >
                      {registering === event.id ? (
                        <>
                          <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                          <span>Traitement...</span>
                        </>
                      ) : (
                        <>
                          <X className="w-4 h-4" />
                          <span>Se désinscrire</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleRegisterForEvent(event.id)}
                      disabled={registering === event.id || 
                               (event.maxParticipants && event.participants.length >= event.maxParticipants)}
                      className="mt-auto w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg disabled:opacity-50"
                    >
                      {registering === event.id ? (
                        <>
                          <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                          <span>Inscription...</span>
                        </>
                      ) : (event.maxParticipants && event.participants.length >= event.maxParticipants) ? (
                        'Complet'
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>S'inscrire</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Section d'information */}
        <div className="mt-8 bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 dark:text-white mb-2">À propos des événements</h4>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Retrouvez ici tous les événements bien-être et les activités d'équipe à venir.
            Vous pouvez vous inscrire aux événements qui vous intéressent et gérer vos inscriptions.
            La participation aux événements vous permet de gagner des points d'expérience et de développer votre bien-être au travail.
          </p>
        </div>

        {/* Modale de confirmation */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Confirmer la désinscription
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Êtes-vous sûr de vouloir annuler votre inscription à cet événement ?
                </p>
                <div className="flex justify-end gap-4">
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleUnregisterFromEvent}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WellnessEvents;