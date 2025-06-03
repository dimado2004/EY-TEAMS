import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { User, Mail, Shield, Save } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { toastService } from '../../services/toastService';
import { updateUserProfile } from '../../lib/auth';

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
      if (!currentUser) {
        throw new Error('Utilisateur non connecté');
      }

      await updateUserProfile(currentUser.uid, {
        displayName,
        updatedAt: new Date().toISOString()
      });

      setSuccess('Profil mis à jour avec succès');
      toastService.success('✨ Profil mis à jour avec succès', loadingToastId);
    } catch (err) {
      console.error('Erreur lors de la mise à jour du profil:', err);
      setError('Erreur lors de la mise à jour du profil');
      toastService.error('❌ Erreur lors de la mise à jour du profil', loadingToastId);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Toaster />
      {/* En-tête avec gradient */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-lg">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Modifier le profil</h2>
            <p className="text-blue-100 mt-1">Personnalisez vos informations</p>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="bg-white rounded-b-xl shadow-lg p-6 space-y-6">
        {error && (
          <div className="animate-shake bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
            <div className="flex items-center gap-2 text-red-800">
              <span className="text-sm font-medium">{error}</span>
            </div>
          </div>
        )}
        
        {success && (
          <div className="animate-fadeIn bg-green-50 border-l-4 border-green-500 p-4 rounded-r-lg">
            <div className="flex items-center gap-2 text-green-800">
              <span className="text-sm font-medium">{success}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-6">
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  disabled
                  value={currentUser?.email || ''}
                  className="pl-10 w-full px-4 py-2.5 bg-gray-50 border border-gray-300 text-gray-500 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block transition-all duration-200"
                />
              </div>
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nom d'affichage
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="pl-10 w-full px-4 py-2.5 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block transition-all duration-200"
                  placeholder="Votre nom d'affichage"
                />
              </div>
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rôle
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Shield className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  disabled
                  value={userProfile?.role || ''}
                  className="pl-10 w-full px-4 py-2.5 bg-gray-50 border border-gray-300 text-gray-500 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block transition-all duration-200"
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Mise à jour...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProfileForm;