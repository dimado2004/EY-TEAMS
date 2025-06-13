import React, { useState, useEffect } from 'react';
import { Calendar, X, MapPin, Clock } from 'lucide-react';
import type { CalendarEvent } from '../../types/calendar';
import type { TeamGroup, TeamMember } from '../../types/team';
import { toastService } from '../../services/toastService';
import { teamService } from '../../services/teamService';
import { teamGroupService } from '../../services/teamGroupService';
import MemberSelector from './MemberSelector';

interface EventFormProps {
  onClose: () => void;
  onSubmit: (event: Omit<CalendarEvent, 'id'>) => Promise<void>;
  event?: CalendarEvent | null;
}

interface EventFormData {
  title: string;
  description: string;
  start: Date;
  end: Date;
  type: CalendarEvent['type'];
  teamId?: string;
  location: string;
  attendees: string[];
}

const EventForm: React.FC<EventFormProps> = ({ onClose, onSubmit, event }) => {
  const [formData, setFormData] = useState<EventFormData>({
    title: event?.title || '',
    description: event?.description || '',
    start: event?.start || new Date(),
    end: event?.end || new Date(),
    type: event?.type || 'meeting',
    teamId: event?.teamId || '',
    location: event?.location || '',
    attendees: event?.attendees || []
  });

  const [loading, setLoading] = useState(false);
  const [teams, setTeams] = useState<TeamGroup[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [allMembers, setAllMembers] = useState<TeamMember[]>([]);

  // Charger les équipes au montage du composant
  useEffect(() => {
    const loadTeams = async () => {
      try {
        const loadedTeams = await teamGroupService.getAllGroups();
        setTeams(loadedTeams);
      } catch (error) {
        console.error('Erreur lors du chargement des équipes:', error);
        toastService.error('Erreur lors du chargement des équipes');
      }
    };

    const loadAllMembers = async () => {
      try {
        const members = await teamService.getAllMembers();
        setAllMembers(members);
      } catch (error) {
        console.error('Erreur lors du chargement des membres:', error);
        toastService.error('Erreur lors du chargement des membres');
      }
    };

    loadTeams();
    loadAllMembers();
  }, []);

  // Charger les membres de l'équipe sélectionnée
  useEffect(() => {
    const loadTeamMembers = async () => {
      if (!formData.teamId) {
        setTeamMembers(allMembers);
        return;
      }

      try {
        const members = await teamService.getMembersByGroup(formData.teamId);
        setTeamMembers(members);
      } catch (error) {
        console.error('Erreur lors du chargement des membres de l\'équipe:', error);
        toastService.error('Erreur lors du chargement des membres de l\'équipe');
        // En cas d'erreur, on utilise la liste complète des membres
        setTeamMembers(allMembers);
      }
    };

    loadTeamMembers();
  }, [formData.teamId, allMembers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      toastService.error('⚠️ Le titre est requis');
      return;
    }

    if (formData.end <= formData.start) {
      toastService.error('⚠️ La date de fin doit être postérieure à la date de début');
      return;
    }

    setLoading(true);
    const loadingToastId = toastService.loading('🔄 Enregistrement de l\'événement...');

    try {
      await onSubmit(formData);
      toastService.success('✨ Événement enregistré avec succès', loadingToastId);
      onClose();
    } catch (err) {
      console.error('Erreur lors de l\'enregistrement:', err);
      toastService.error('❌ Erreur lors de l\'enregistrement de l\'événement', loadingToastId);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (field: 'start' | 'end', value: string) => {
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      setFormData(prev => ({
        ...prev,
        [field]: date
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {event ? 'Modifier l\'événement' : 'Nouvel événement'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Titre
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Date et heure de début
              </label>
              <input
                type="datetime-local"
                value={formData.start.toISOString().slice(0, 16)}
                onChange={(e) => handleDateChange('start', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Date et heure de fin
              </label>
              <input
                type="datetime-local"
                value={formData.end.toISOString().slice(0, 16)}
                onChange={(e) => handleDateChange('end', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as CalendarEvent['type'] })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                required
              >
                <option value="meeting">Réunion</option>
                <option value="deadline">Deadline</option>
                <option value="event">Événement</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Équipe (optionnel)
              </label>
              <select
                value={formData.teamId}
                onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="">Tous les membres</option>
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Membres concernés
            </label>
            <MemberSelector
              members={teamMembers}
              selectedIds={formData.attendees}
              onChange={(selectedIds) => setFormData({ ...formData, attendees: selectedIds })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Lieu
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 dark:bg-gray-700 dark:text-white"
                placeholder="Salle de réunion, Lien visio..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 dark:hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              <Clock className="w-4 h-4" />
              {event ? 'Mettre à jour' : 'Créer l\'événement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventForm;