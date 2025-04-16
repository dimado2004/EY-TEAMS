import React, { useState } from 'react';
import { Clock, EyeOff, Tag, User, ThumbsUp, Reply, Flag, Send, ChevronDown, ChevronRight } from 'lucide-react';
import type { FeedbackEntry } from '../../types/feedback';

interface FeedbackCardProps {
  feedback: FeedbackEntry;
  replies?: FeedbackEntry[];
  currentUser: any;
  onReaction: (feedbackId: string, type: 'like' | 'helpful') => Promise<void>;
  onReply: (feedbackId: string, content: string) => Promise<void>;
  isReply?: boolean;
  indentationLevel?: number;
}

const FeedbackCard: React.FC<FeedbackCardProps> = ({
  feedback,
  replies = [],
  currentUser,
  onReaction,
  onReply,
  isReply = false,
  indentationLevel = 0
}) => {
  const [replyContent, setReplyContent] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [showReplies, setShowReplies] = useState(true);

  const hasReplies = replies && replies.length > 0;

  const handleReply = async () => {
    if (!replyContent.trim()) return;
    await onReply(feedback.id, replyContent);
    setReplyContent('');
    setIsReplying(false);
    setShowReplies(true); // Afficher automatiquement les réponses après avoir répondu
  };

  // Marge d'indentation pour les réponses imbriquées
  const indentationStyle = {
    marginLeft: `${indentationLevel * 16}px`,
    borderLeft: indentationLevel > 0 ? '2px solid #e5e7eb' : 'none',
    paddingLeft: indentationLevel > 0 ? '16px' : '0',
  };

  return (
    <div className={`${isReply ? 'mt-3' : 'mb-6'}`}>
      <div 
        className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-800 transition-colors shadow-sm hover:shadow-md"
        style={indentationStyle}
      >
        {/* En-tête de la carte */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <img
                src={feedback.from.avatar || 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png'}
                alt={feedback.from.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-sm"
              />
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                  {feedback.from.name}
                  {feedback.private && (
                    <span className="inline-flex items-center gap-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
                      <EyeOff className="w-3 h-3" />
                      Privé
                    </span>
                  )}
                </h4>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <Clock className="w-4 h-4" />
                  {feedback.timestamp.toDate().toLocaleString()}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                feedback.type === 'praise' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                feedback.type === 'suggestion' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
                'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
              }`}>
                <Tag className="w-3 h-3" />
                {feedback.type}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 rounded-full text-xs">
                <User className="w-3 h-3" />
                {feedback.category}
              </span>
            </div>
          </div>
        </div>

        {/* Contenu */}
        <div className="p-4">
          {/* Si c'est une réponse et que le feedback fait référence à un message précédent */}
          {isReply && feedback.replyTo && (
            <div className="mb-3 pb-3 border-b border-gray-100 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400 italic">
              <span className="font-medium">En réponse à :</span>
              <p className="mt-1 line-clamp-2">{feedback.replyTo.content}</p>
            </div>
          )}

          <p className="text-gray-700 dark:text-gray-300 mb-4 whitespace-pre-wrap">{feedback.content}</p>

          {/* Actions */}
          <div className="flex items-center gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={() => onReaction(feedback.id, 'like')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                feedback.reactions.some(r => r.userId === currentUser?.uid && r.type === 'like')
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span className="text-sm font-medium">
                {feedback.reactions.filter(r => r.type === 'like').length}
              </span>
            </button>
            <button
              onClick={() => setIsReplying(!isReplying)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                isReplying
                  ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <Reply className="w-4 h-4" />
              <span className="text-sm font-medium">Répondre</span>
            </button>
            {!feedback.private && (
              <button 
                className="flex items-center gap-1.5 px-3 py-1.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg ml-auto"
                title="Signaler"
              >
                <Flag className="w-4 h-4" />
              </button>
            )}
            
            {/* Bouton pour afficher/masquer les réponses */}
            {hasReplies && (
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                {showReplies ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                <span className="text-sm font-medium">{replies.length} réponse{replies.length !== 1 ? 's' : ''}</span>
              </button>
            )}
          </div>

          {/* Formulaire de réponse */}
          {isReplying && (
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
              <div className="flex gap-4">
                <img
                  src={currentUser?.avatar || 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png'}
                  alt="Profile"
                  className="w-8 h-8 rounded-full"
                />
                <div className="flex-1">
                  <textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Votre réponse..."
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white resize-none"
                    rows={3}
                  />
                  <div className="flex justify-end gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsReplying(false);
                        setReplyContent('');
                      }}
                      className="px-3 py-1.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      onClick={handleReply}
                      disabled={!replyContent.trim()}
                      className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-500 disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      Répondre
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Afficher les réponses imbriquées si disponibles */}
      {hasReplies && showReplies && (
        <div className="mt-2">
          {replies.map((reply) => (
            <FeedbackCard
              key={reply.id}
              feedback={reply}
              replies={[]} // Pas de réponses supplémentaires pour l'instant (limitation de l'imbrication)
              currentUser={currentUser}
              onReaction={onReaction}
              onReply={onReply}
              isReply={true}
              indentationLevel={indentationLevel + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedbackCard;