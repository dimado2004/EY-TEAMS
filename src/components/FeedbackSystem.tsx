import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { feedbackService } from '../services/feedbackService';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { notificationService } from '../services/notificationService';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import FeedbackForm from './feedback/FeedbackForm';
import FeedbackFilters from './feedback/FeedbackFilters';
import FeedbackList from './feedback/FeedbackList';

const FeedbackSystem: React.FC = () => {
  const { currentUser, userProfile } = useAuth();
  const [feedback, setFeedback] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // États pour les filtres
  const [filters, setFilters] = useState({
    type: 'all',
    category: 'all',
    dateRange: 'all',
    onlyPrivate: false,
    search: ''
  });

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [feedbackData, usersData] = await Promise.all([
        feedbackService.getFeedbackForUser(currentUser!.uid),
        getDocs(collection(db, 'users'))
      ]);
      
      // Trier les feedbacks du plus récent au plus ancien
      const sortedFeedback = feedbackData.sort((a, b) => 
        b.timestamp.seconds - a.timestamp.seconds
      );
      
      setFeedback(sortedFeedback);
      setUsers(usersData.docs.map(doc => ({ ...doc.data(), uid: doc.id })));
      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (feedbackData: any) => {
    try {
      setLoading(true);
      const recipient = users.find(u => u.uid === feedbackData.to);
      if (!recipient) return;

      const newFeedback = await feedbackService.createFeedback({
        from: {
          id: currentUser!.uid,
          name: userProfile!.displayName || userProfile!.email,
          avatar: userProfile!.avatar || ''
        },
        to: {
          id: recipient.uid,
          name: recipient.displayName || recipient.email,
          avatar: recipient.avatar || ''
        },
        type: feedbackData.type,
        category: feedbackData.category,
        content: feedbackData.content,
        private: feedbackData.private
      });

      await notificationService.createNotification({
        userId: recipient.uid,
        type: 'feedback',
        title: 'Nouveau feedback reçu',
        message: `${userProfile!.displayName || userProfile!.email} vous a envoyé un feedback`,
        priority: 'medium',
        link: `/feedback/${newFeedback.id}`
      });

      // Mettre à jour l'état local
      setFeedback(prev => [newFeedback, ...prev]);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleReaction = async (feedbackId: string, type: 'like' | 'helpful') => {
    if (!currentUser) return;
    try {
      await feedbackService.addReaction(feedbackId, currentUser.uid, type);
      loadData();
    } catch (err) {
      console.error('Error adding reaction:', err);
    }
  };

  const handleReply = async (feedbackId: string, content: string) => {
    if (!currentUser || !userProfile || !content.trim()) return;

    try {
      setLoading(true);
      const originalFeedback = feedback.find(f => f.id === feedbackId);
      if (!originalFeedback) return;

      const replyData = {
        from: {
          id: currentUser.uid,
          name: userProfile.displayName || userProfile.email,
          avatar: userProfile.avatar || ''
        },
        to: originalFeedback.from,
        type: originalFeedback.type,
        category: originalFeedback.category,
        content: content,
        private: originalFeedback.private,
        replyTo: {
          id: feedbackId,
          content: originalFeedback.content
        }
      };

      const createdReply = await feedbackService.createFeedback(replyData);

      await notificationService.createNotification({
        userId: originalFeedback.from.id,
        type: 'feedback',
        title: 'Nouvelle réponse à votre feedback',
        message: `${userProfile.displayName || userProfile.email} a répondu à votre feedback`,
        priority: 'medium',
        link: `/feedback/${createdReply.id}`
      });

      // Mettre à jour l'état local en ajoutant la nouvelle réponse
      setFeedback(prev => [createdReply, ...prev]);
      
      // Rechargement complet pour s'assurer que tous les fils sont bien organisés
      await loadData();
    } catch (err) {
      console.error('Error submitting reply:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFeedback = feedback.filter(entry => {
    if (filters.type !== 'all' && entry.type !== filters.type) return false;
    if (filters.category !== 'all' && entry.category !== filters.category) return false;
    if (filters.onlyPrivate && !entry.private) return false;
    
    if (filters.dateRange !== 'all') {
      const date = entry.timestamp.toDate();
      const now = new Date();
      switch (filters.dateRange) {
        case 'today':
          if (date.toDateString() !== now.toDateString()) return false;
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          if (date < weekAgo) return false;
          break;
        case 'month':
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          if (date < monthAgo) return false;
          break;
      }
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        entry.content.toLowerCase().includes(searchLower) ||
        entry.from.name.toLowerCase().includes(searchLower) ||
        entry.to.name.toLowerCase().includes(searchLower)
      );
    }

    return true;
  });

  if (loading && !feedback.length) {
    return <LoadingState message="Chargement des feedbacks..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      <FeedbackForm
        onSubmit={handleSubmit}
        loading={loading}
        users={users}
      />

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Feedbacks reçus</h3>
          
          <FeedbackFilters
            filters={filters}
            onFiltersChange={setFilters}
            onReset={() => setFilters({
              type: 'all',
              category: 'all',
              dateRange: 'all',
              onlyPrivate: false,
              search: ''
            })}
          />
        </div>

        <FeedbackList
          feedback={filteredFeedback}
          currentUser={currentUser}
          onReaction={handleReaction}
          onReply={handleReply}
        />
      </div>
    </div>
  );
};

export default FeedbackSystem;