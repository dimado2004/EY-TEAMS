import React, { useState } from 'react';
import { X, Calendar, Clock, FileText, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Timestamp } from 'firebase/firestore';
import LoadingState from '../LoadingState';
import { Toaster } from 'react-hot-toast';
import { toastService } from '../../services/toastService';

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
  description: string;
  status: 'pending' | 'approved' | 'rejected';
}

const AbsenceForm: React.FC<AbsenceFormProps> = ({ onClose, onSubmit }) => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    type: 'vacation' as AbsenceData['type'],
    reason: '',
    halfDay: false,
    period: '' as '' | 'morning' | 'afternoon',
    description: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.reason.trim()) {
      toastService.error('⚠️ Le motif est requis');
      return;
    }

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);

    if (endDate < startDate) {
      toastService.error('⚠️ La date de fin doit être postérieure à la date de début');
      return;
    }

    setLoading(true);
    const loadingToastId = toastService.loading('🔄 Enregistrement de l\'absence...');

    try {
      await onSubmit({
        userId: currentUser!.uid,
        startDate: Timestamp.fromDate(startDate),
        endDate: Timestamp.fromDate(endDate),
        type: formData.type,
        reason: formData.reason,
        halfDay: formData.halfDay,
        period: formData.period,
        description: formData.description,
        status: 'pending'
      });
      toastService.success('✨ Demande d\'absence enregistrée avec succès', loadingToastId);
      onClose();
    } catch (err) {
      console.error('Erreur lors de l\'enregistrement:', err);
      toastService.error('❌ Erreur lors de l\'enregistrement de la demande', loadingToastId);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingState message="Enregistrement de la demande..." />;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Toaster />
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