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

  // Organisation des feedbacks par fils de conversation
  const organizeThreads = () => {
    // Créer un mapping des feedbacks par ID
    const feedbackMap = new Map<string, FeedbackEntry>();
    feedback.forEach(entry => {
      feedbackMap.set(entry.id, entry);
    });

    // Structures pour organiser les threads
    const rootFeedbacks: FeedbackEntry[] = [];
    const repliesMap = new Map<string, FeedbackEntry[]>();

    // Premier passage: identifier les racines et collecter les réponses
    feedback.forEach(entry => {
      // Si c'est une réponse (a un champ replyTo)
      if (entry.replyTo && entry.replyTo.id) {
        const parentId = entry.replyTo.id;
        if (!repliesMap.has(parentId)) {
          repliesMap.set(parentId, []);
        }
        repliesMap.get(parentId)?.push(entry);
      } else {
        // C'est un feedback racine
        rootFeedbacks.push(entry);
      }
    });

    // Trier les réponses par date (du plus récent au plus ancien)
    repliesMap.forEach((replies, parentId) => {
      replies.sort((a, b) => b.timestamp.seconds - a.timestamp.seconds);
    });

    // Trier les feedbacks racine par date (du plus récent au plus ancien)
    rootFeedbacks.sort((a, b) => b.timestamp.seconds - a.timestamp.seconds);

    return { rootFeedbacks, repliesMap };
  };

  const { rootFeedbacks, repliesMap } = organizeThreads();

  return (
    <div className="space-y-4">
      {rootFeedbacks.map((entry) => (
        <FeedbackCard
          key={entry.id}
          feedback={entry}
          replies={repliesMap.get(entry.id) || []}
          currentUser={currentUser}
          onReaction={onReaction}
          onReply={onReply}
        />
      ))}
    </div>
  );
};

export default FeedbackList;