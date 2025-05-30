import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { User } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { toastService } from '../../services/toastService';

const UpdateProfileForm: React.FC = () => {
  const { userProfile, currentUser } = useAuth();
  const [displayName, setDisplayName] = useState(userProfile?.displayName || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!displayName.trim()) {
      setError('Le nom d\'affichage est requis');
      toastService.error('⚠️ Le nom d\'affichage est requis');
      setLoading(false);
      return;
    }

    const loadingToastId = toastService.loading('🔄 Mise à jour du profil...');

    try {
      // Mettre à jour le profil
      await currentUser?.updateProfile({
        displayName
      });
      setSuccess('Profil mis à jour avec succès');
      toastService.success('✨ Profil mis à jour avec succès', loadingToastId);
    } catch (err) {
      setError('Erreur lors de la mise à jour du profil');
      toastService.error('❌ Erreur lors de la mise à jour du profil', loadingToastId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
      <Toaster />
      <div className="flex items-center gap-3 mb-6">
        <User className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-900">Modifier le profil</h2>
      </div>

      {error && (
        <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            disabled
            value={currentUser?.email || ''}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500 sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Nom d'affichage
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Rôle
          </label>
          <input
            type="text"
            disabled
            value={userProfile?.role || ''}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500 sm:text-sm"
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Mise à jour...' : 'Mettre à jour le profil'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateProfileForm;