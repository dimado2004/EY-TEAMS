import React, { useState } from 'react';
import { Send } from 'lucide-react';
import type { FeedbackEntry } from '../../types/feedback';

interface FeedbackFormProps {
  onSubmit: (feedback: Omit<FeedbackEntry, 'id' | 'timestamp' | 'reactions'>) => Promise<void>;
  loading: boolean;
  users: any[];
}

const FeedbackForm: React.FC<FeedbackFormProps> = ({ onSubmit, loading, users }) => {
  const [formData, setFormData] = useState({
    to: '',
    type: 'praise' as FeedbackEntry['type'],
    content: '',
    category: 'performance' as FeedbackEntry['category'],
    private: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const recipient = users.find(u => u.uid === formData.to);
    if (!recipient) return;

    await onSubmit(formData);
    setFormData({
      to: '',
      type: 'praise',
      content: '',
      category: 'performance',
      private: false
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Donner un feedback</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Destinataire
            </label>
            <select
              value={formData.to}
              onChange={(e) => setFormData({ ...formData, to: e.target.value })}
              className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              required
            >
              <option value="">Sélectionner un utilisateur</option>
              {users.map(user => (
                <option key={user.uid} value={user.uid}>
                  {user.displayName || user.email}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Type de feedback
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ 
                ...formData, 
                type: e.target.value as FeedbackEntry['type']
              })}
              className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              required
            >
              <option value="praise">Félicitations</option>
              <option value="suggestion">Suggestion</option>
              <option value="concern">Point d'attention</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Catégorie
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({
              ...formData,
              category: e.target.value as FeedbackEntry['category']
            })}
            className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            required
          >
            <option value="performance">Performance</option>
            <option value="collaboration">Collaboration</option>
            <option value="innovation">Innovation</option>
            <option value="leadership">Leadership</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Message
          </label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            rows={4}
            className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Votre feedback..."
            required
          />
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.private}
              onChange={(e) => setFormData({ ...formData, private: e.target.checked })}
              className="rounded border-gray-300 dark:border-gray-600 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-gray-700"
            />
            <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">Feedback privé</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-500 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Envoi...' : 'Envoyer le feedback'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FeedbackForm;