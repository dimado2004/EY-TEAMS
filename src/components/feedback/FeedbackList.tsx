import React from 'react';
import { MessageSquare } from 'lucide-react';
import type { FeedbackEntry } from '../../types/feedback';
import FeedbackCard from './FeedbackCard';

interface FeedbackListProps {
  feedback: FeedbackEntry[];
  currentUser: any;
  onReaction: (feedbackId: string, type: 'like' | 'helpful') => Promise<void>;
  onReply: (feedbackId: string, content: string) => Promise<void>;
}

const FeedbackList: React.FC<FeedbackListProps> = ({
  feedback,
  currentUser,
  onReaction,
  onReply
}) => {
  if (feedback.length === 0) {
    return (
      <div className="col-span-2 text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
        <MessageSquare className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">Aucun feedback ne correspond à vos critères</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {feedback.map((entry) => (
        <FeedbackCard
          key={entry.id}
          feedback={entry}
          currentUser={currentUser}
          onReaction={onReaction}
          onReply={onReply}
        />
      ))}
    </div>
  );
};

export default FeedbackList;