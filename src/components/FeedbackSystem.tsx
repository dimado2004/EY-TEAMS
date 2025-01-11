import React, { useState } from 'react';
import { MessageSquare, ThumbsUp, Flag, Send } from 'lucide-react';
import type { FeedbackEntry, TeamMember } from '../types';

interface FeedbackSystemProps {
  currentUser: TeamMember;
  teamMembers: TeamMember[];
  feedback: FeedbackEntry[];
  onSubmitFeedback: (feedback: Omit<FeedbackEntry, 'id' | 'timestamp'>) => void;
}

const FeedbackSystem: React.FC<FeedbackSystemProps> = ({
  currentUser,
  teamMembers,
  feedback,
  onSubmitFeedback
}) => {
  const [newFeedback, setNewFeedback] = useState({
    to: '',
    type: 'praise' as FeedbackEntry['type'],
    content: '',
    category: 'performance' as FeedbackEntry['category'],
    private: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const recipient = teamMembers.find(m => m.id === newFeedback.to);
    if (!recipient) return;

    onSubmitFeedback({
      from: currentUser,
      to: recipient,
      type: newFeedback.type,
      content: newFeedback.content,
      category: newFeedback.category,
      private: newFeedback.private,
      reactions: []
    });

    setNewFeedback({
      to: '',
      type: 'praise',
      content: '',
      category: 'performance',
      private: false
    });
  };

  return (
    <div className="space-y-6">
      {/* Formulaire de feedback */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Donner un feedback</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Destinataire
              </label>
              <select
                value={newFeedback.to}
                onChange={(e) => setNewFeedback({ ...newFeedback, to: e.target.value })}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Sélectionner un membre</option>
                {teamMembers
                  .filter(m => m.id !== currentUser.id)
                  .map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name} - {member.role}
                    </option>
                  ))
                }
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de feedback
              </label>
              <select
                value={newFeedback.type}
                onChange={(e) => setNewFeedback({ 
                  ...newFeedback, 
                  type: e.target.value as FeedbackEntry['type']
                })}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="praise">Félicitations</option>
                <option value="suggestion">Suggestion</option>
                <option value="concern">Point d'attention</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Catégorie
            </label>
            <select
              value={newFeedback.category}
              onChange={(e) => setNewFeedback({
                ...newFeedback,
                category: e.target.value as FeedbackEntry['category']
              })}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="performance">Performance</option>
              <option value="collaboration">Collaboration</option>
              <option value="innovation">Innovation</option>
              <option value="leadership">Leadership</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Message
            </label>
            <textarea
              value={newFeedback.content}
              onChange={(e) => setNewFeedback({ ...newFeedback, content: e.target.value })}
              rows={4}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Votre feedback..."
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={newFeedback.private}
                onChange={(e) => setNewFeedback({ ...newFeedback, private: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-600">Feedback privé</span>
            </label>

            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Envoyer le feedback
            </button>
          </div>
        </form>
      </div>

      {/* Liste des feedbacks */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Feedbacks récents</h3>
        <div className="space-y-6">
          {feedback.map((entry) => (
            <div key={entry.id} className="border-b border-gray-100 last:border-0 pb-6 last:pb-0">
              <div className="flex items-start gap-4">
                <img
                  src={entry.from.avatar}
                  alt={entry.from.name}
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {entry.from.name} → {entry.to.name}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {new Date(entry.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        entry.type === 'praise' ? 'bg-green-100 text-green-800' :
                        entry.type === 'suggestion' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {entry.type}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800`}>
                        {entry.category}
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-700 mt-2">{entry.content}</p>

                  <div className="flex items-center gap-4 mt-4">
                    <button className="flex items-center gap-1 text-gray-600 hover:text-blue-600">
                      <ThumbsUp className="w-4 h-4" />
                      <span className="text-sm">Utile (12)</span>
                    </button>
                    <button className="flex items-center gap-1 text-gray-600 hover:text-blue-600">
                      <MessageSquare className="w-4 h-4" />
                      <span className="text-sm">Répondre</span>
                    </button>
                    <button className="flex items-center gap-1 text-gray-600 hover:text-red-600">
                      <Flag className="w-4 h-4" />
                      <span className="text-sm">Signaler</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeedbackSystem;