import React, { useState } from 'react';
import { X, Calendar, Home, Building2, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { attendanceService } from '../../services/attendanceService';
import type { WeeklySchedule } from '../../types/attendance';
import type { UserProfile } from '../../types/auth';
import LoadingState from '../LoadingState';
import PointsEarnedModal from '../modals/PointsEarnedModal';

interface WeeklyScheduleFormProps {
  onClose: () => void;
  onSubmit: (schedule: WeeklySchedule) => Promise<void>;
  selectedWeek: Date;
  users: UserProfile[];
}

const WeeklyScheduleForm: React.FC<WeeklyScheduleFormProps> = ({ 
  onClose, 
  selectedWeek,
  users
}) => {
  const { currentUser, userProfile } = useAuth();
  const isSuperAdmin = userProfile?.role === 'superadmin';

  const [selectedUserId, setSelectedUserId] = useState(currentUser?.uid || '');
  const [schedule, setSchedule] = useState<WeeklySchedule['schedule']>({
    monday: 'office',
    tuesday: 'office',
    wednesday: 'remote',
    thursday: 'office',
    friday: 'remote'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;

    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      // Calculer les dates de début et fin de la semaine
      const weekStart = new Date(selectedWeek);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1); // Lundi
      weekStart.setHours(0, 0, 0, 0);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 4); // Vendredi
      weekEnd.setHours(23, 59, 59, 999);

      // Vérifier si un planning existe déjà
      const existingSchedule = await attendanceService.schedule.getWeeklySchedule(selectedUserId, weekStart);
      
      // Soumettre le planning
      await attendanceService.schedule.submitWeeklySchedule(
        selectedUserId,
        weekStart,
        weekEnd,
        schedule
      );

      setSuccess(true);
      
      // Si c'est un nouveau planning, afficher la modale des points
      if (!existingSchedule) {
        setPointsEarned(200);
        setShowPointsModal(true);
      } else {
        // Attendre un peu pour montrer le message de succès
        setTimeout(() => {
          onClose();
        }, 1500);
      }

    } catch (err) {
      console.error('Error saving weekly schedule:', err);
      setError('Erreur lors de l\'enregistrement du planning');
    } finally {
      setLoading(false);
    }
  };

  const days = [
    { key: 'monday' as const, label: 'Lundi' },
    { key: 'tuesday' as const, label: 'Mardi' },
    { key: 'wednesday' as const, label: 'Mercredi' },
    { key: 'thursday' as const, label: 'Jeudi' },
    { key: 'friday' as const, label: 'Vendredi' }
  ];

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg w-full max-w-lg p-6">
          <LoadingState message="Enregistrement du planning..." />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg w-full max-w-lg">
          <div className="flex justify-between items-center p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">Planning hebdomadaire</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mx-6 mt-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mx-6 mt-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700">
              Planning enregistré avec succès !
            </div>
          )}

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Sélection de l'utilisateur */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Utilisateur
              </label>
              {isSuperAdmin ? (
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Sélectionner un utilisateur</option>
                  {users.map((user) => (
                    <option key={user.uid} value={user.uid}>
                      {user.displayName || user.email}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={userProfile?.displayName || userProfile?.email || ''}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                />
              )}
            </div>

            <div className="space-y-4">
              {days.map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 w-24">{label}</span>
                  <div className="flex gap-2">
                    <label className={`flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer ${
                      schedule[key] === 'office' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                      <input
                        type="radio"
                        name={key}
                        value="office"
                        checked={schedule[key] === 'office'}
                        onChange={() => setSchedule(prev => ({ ...prev, [key]: 'office' }))}
                        className="sr-only"
                      />
                      <Building2 className="w-4 h-4" />
                      <span>Bureau</span>
                    </label>

                    <label className={`flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer ${
                      schedule[key] === 'remote' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                      <input
                        type="radio"
                        name={key}
                        value="remote"
                        checked={schedule[key] === 'remote'}
                        onChange={() => setSchedule(prev => ({ ...prev, [key]: 'remote' }))}
                        className="sr-only"
                      />
                      <Home className="w-4 h-4" />
                      <span>Télétravail</span>
                    </label>

                    <label className={`flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer ${
                      schedule[key] === 'off' 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                      <input
                        type="radio"
                        name={key}
                        value="off"
                        checked={schedule[key] === 'off'}
                        onChange={() => setSchedule(prev => ({ ...prev, [key]: 'off' }))}
                        className="sr-only"
                      />
                      <X className="w-4 h-4" />
                      <span>Absent</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 hover:text-gray-900"
                disabled={loading}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                disabled={loading}
              >
                <Save className="w-4 h-4" />
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {showPointsModal && userProfile && (
        <PointsEarnedModal
          onClose={() => {
            setShowPointsModal(false);
            onClose();
          }}
          points={pointsEarned}
          level={userProfile.level}
          title="Planning soumis !"
          message="Merci d'avoir soumis votre planning hebdomadaire. Voici votre récompense !"
        />
      )}
    </>
  );
};

export default WeeklyScheduleForm;