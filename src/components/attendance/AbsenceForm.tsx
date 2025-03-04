import React, { useState } from 'react';
import { X, Calendar, Clock, FileText, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Timestamp } from 'firebase/firestore';
import LoadingState from '../LoadingState';

interface AbsenceFormProps {
  onClose: () => void;
  onSubmit: (absence: AbsenceData) => Promise<void>;
}

interface AbsenceData {
  userId: string;
  startDate: Timestamp;
  endDate: Timestamp;
  type: 'vacation' | 'sick' | 'personal' | 'other';
  reason: string;
  halfDay?: boolean;
  period?: 'morning' | 'afternoon';
}

const AbsenceForm: React.FC<AbsenceFormProps> = ({ onClose, onSubmit }) => {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    type: 'vacation' as AbsenceData['type'],
    reason: '',
    halfDay: false,
    period: '' as '' | 'morning' | 'afternoon'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      // Valider les dates
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);

      if (endDate < startDate) {
        setError('La date de fin doit être postérieure à la date de début');
        return;
      }

      // Préparer les données d'absence
      const absenceData: AbsenceData = {
        userId: currentUser.uid,
        startDate: Timestamp.fromDate(startDate),
        endDate: Timestamp.fromDate(endDate),
        type: formData.type,
        reason: formData.reason,
        halfDay: formData.halfDay,
        // N'inclure period que si halfDay est true et qu'une période est sélectionnée
        ...(formData.halfDay && formData.period ? { period: formData.period } : {})
      };

      await onSubmit(absenceData);
      setSuccess(true);
      
      // Attendre un peu pour montrer le message de succès
      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (err) {
      console.error('Error submitting absence:', err);
      setError('Erreur lors de la soumission de l\'absence');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg w-full max-w-lg p-6">
          <LoadingState message="Enregistrement de l'absence..." />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-lg">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Déclarer une absence</h2>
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
            Absence enregistrée avec succès !
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de début
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de fin
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type d'absence
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ 
                ...formData, 
                type: e.target.value as AbsenceData['type']
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="vacation">Congés payés</option>
              <option value="sick">Maladie</option>
              <option value="personal">Congé personnel</option>
              <option value="other">Autre</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Motif
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Précisez le motif de votre absence..."
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.halfDay}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  halfDay: e.target.checked,
                  // Réinitialiser la période si on décoche la demi-journée
                  period: e.target.checked ? formData.period : ''
                })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Demi-journée</span>
            </label>
          </div>

          {formData.halfDay && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Période
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="period"
                    value="morning"
                    checked={formData.period === 'morning'}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      period: e.target.value as 'morning' | 'afternoon'
                    })}
                    className="rounded-full border-gray-300 text-blue-600 focus:ring-blue-500"
                    required={formData.halfDay}
                  />
                  <span className="text-sm text-gray-700">Matin</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="period"
                    value="afternoon"
                    checked={formData.period === 'afternoon'}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      period: e.target.value as 'morning' | 'afternoon'
                    })}
                    className="rounded-full border-gray-300 text-blue-600 focus:ring-blue-500"
                    required={formData.halfDay}
                  />
                  <span className="text-sm text-gray-700">Après-midi</span>
                </label>
              </div>
            </div>
          )}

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
  );
};

export default AbsenceForm;