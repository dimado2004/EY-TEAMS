import React, { useState } from 'react';
import { Send, User, Tag, MessageSquare, EyeOff } from 'lucide-react';
import type { FeedbackEntry } from '../../types/feedback';

interface User {
  uid: string;
  displayName?: string;
  email: string;
  avatar?: string;
}

interface FeedbackFormProps {
  onSubmit: (feedback: Omit<FeedbackEntry, 'id' | 'timestamp' | 'reactions'>) => Promise<void>;
  loading: boolean;
  users: User[];
}

const FeedbackForm: React.FC<FeedbackFormProps> = ({ onSubmit, loading, users }) => {
  const [formData, setFormData] = useState({
    to: '',
    type: 'praise' as FeedbackEntry['type'],
    content: '',
    category: 'performance' as FeedbackEntry['category'],
    private: false,
    from: {
      id: '',
      name: '',
      avatar: ''
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const recipient = users.find(u => u.uid === formData.to);
    if (!recipient) return;

    await onSubmit({
      ...formData,
      to: {
        id: recipient.uid,
        name: recipient.displayName || recipient.email,
        avatar: recipient.avatar || ''
      }
    });

    setFormData({
      to: '',
      type: 'praise',
      content: '',
      category: 'performance',
      private: false,
      from: {
        id: '',
        name: '',
        avatar: ''
      }
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      {/* En-tête du formulaire */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Donner un feedback
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Partagez vos observations et suggestions constructives
            </p>
          </div>
        </div>
      </div>

      {/* Corps du formulaire */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Destinataire
            </label>
            <div className="relative">
              <select
                value={formData.to}
                onChange={(e) => setFormData({ ...formData, to: e.target.value })}
                className="block w-full pl-4 pr-10 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                required
              >
                <option value="">Sélectionner un utilisateur</option>
                {users.map(user => (
                  <option key={user.uid} value={user.uid}>
                    {user.displayName || user.email}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Type de feedback
            </label>
            <div className="relative">
              <select
                value={formData.type}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  type: e.target.value as FeedbackEntry['type']
                })}
                className="block w-full pl-4 pr-10 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                required
              >
                <option value="praise">Félicitations</option>
                <option value="suggestion">Suggestion</option>
                <option value="concern">Point d'attention</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <Tag className="h-5 w-5 text-gray-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Catégorie
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['performance', 'collaboration', 'innovation', 'leadership'].map((category) => (
              <label
                key={category}
                className={`flex items-center justify-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  formData.category === category
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                    : 'border-gray-200 dark:border-gray-700 hover:border-purple-200 dark:hover:border-purple-800'
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value={category}
                  checked={formData.category === category}
                  onChange={(e) => setFormData({
                    ...formData,
                    category: e.target.value as FeedbackEntry['category']
                  })}
                  className="sr-only"
                />
                <span className="text-sm font-medium capitalize">
                  {category}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Message
          </label>
          <div className="relative">
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={4}
              className="block w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 resize-none"
              placeholder="Décrivez votre feedback de manière constructive..."
              required
            />
            <div className="absolute bottom-3 right-3 text-sm text-gray-400">
              {formData.content.length} caractères
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={formData.private}
                onChange={(e) => setFormData({ ...formData, private: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 dark:peer-focus:ring-purple-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-purple-600"></div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
              <EyeOff className="w-4 h-4" />
              Feedback privé
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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