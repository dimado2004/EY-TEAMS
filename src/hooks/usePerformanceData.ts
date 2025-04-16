import { useState, useEffect } from 'react';
import { teamService } from '../services/teamService';
import { taskService } from '../services/taskService';
import { feedbackService } from '../services/feedbackService';
import { achievementService } from '../services/achievementService';
import type { TeamMember } from '../types/team';

export const usePerformanceData = (memberId: string, timeframe: 'week' | 'month' | 'quarter' = 'week') => {
  const [member, setMember] = useState<TeamMember | null>(null);
  const [performanceStats, setPerformanceStats] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [levelProgress, setLevelProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (memberId) {
      loadData(memberId);
    }
  }, [memberId, timeframe]);

  const loadData = async (id: string) => {
    try {
      setLoading(true);
      setError(null);

      // Charger d'abord les données minimales nécessaires pour afficher la page
      const memberData = await teamService.getMember(id);
      setMember(memberData);

      // Charger les données en parallèle de manière plus contrôlée
      // et mettre à jour l'état au fur et à mesure qu'elles sont disponibles
      const loadTasksPromise = taskService.getTasksByAssignee(id)
        .then(tasksData => {
          const filteredTasks = filterByTimeframe(tasksData, timeframe);
          setTasks(filteredTasks);
          return filteredTasks;
        })
        .catch(err => {
          console.error('Error loading tasks:', err);
          return [];
        });

      const loadFeedbackPromise = feedbackService.getFeedbackForUser(id)
        .then(feedbackData => {
          const filteredFeedback = filterByTimeframe(feedbackData, timeframe);
          setFeedback(filteredFeedback);
          return filteredFeedback;
        })
        .catch(err => {
          console.error('Error loading feedback:', err);
          return [];
        });

      const loadAchievementsPromise = achievementService.getMemberAchievements(id)
        .then(achievementsData => {
          setAchievements(achievementsData);
          return achievementsData;
        })
        .catch(err => {
          console.error('Error loading achievements:', err);
          return [];
        });

      // Ces données sont non-bloquantes, on les charge en arrière-plan
      Promise.all([
        achievementService.getLevelProgress(id)
          .then(levelProgressData => {
            setLevelProgress(levelProgressData);
            return levelProgressData;
          })
          .catch(err => {
            console.error('Error loading level progress:', err);
            return null;
          }),
        
        achievementService.getMemberStats(id)
          .then(statsData => {
            setPerformanceStats(statsData);
            return statsData;
          })
          .catch(err => {
            console.error('Error loading performance stats:', err);
            return null;
          })
      ]).finally(() => {
        setLoading(false);
      });

      // Marquer le chargement comme terminé dès que les données essentielles sont disponibles
      // même si certaines données secondaires sont encore en cours de chargement
      Promise.all([loadTasksPromise, loadFeedbackPromise, loadAchievementsPromise])
        .then(() => {
          setLoading(false);
        });

    } catch (err) {
      console.error('Error loading performance data:', err);
      setError(err as Error);
      setLoading(false);
    }
  };

  // Fonction pour filtrer les données en fonction du timeframe
  const filterByTimeframe = (data: any[], timeframe: 'week' | 'month' | 'quarter') => {
    if (!data || !Array.isArray(data)) return [];
    
    const now = new Date();
    let cutoffDate: Date;

    switch (timeframe) {
      case 'week':
        cutoffDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        cutoffDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case 'quarter':
        cutoffDate = new Date(now.setMonth(now.getMonth() - 3));
        break;
    }

    return data.filter(item => {
      // Déterminer la date de l'élément (tâche ou feedback)
      const itemDate = item.timestamp 
        ? new Date(item.timestamp.seconds * 1000)  // Pour les feedbacks
        : item.dueDate 
        ? new Date(item.dueDate.seconds * 1000)    // Pour les tâches
        : null;
      
      return itemDate && itemDate >= cutoffDate;
    });
  };

  return { 
    member, 
    performanceStats, 
    tasks, 
    feedback, 
    achievements,
    levelProgress,
    loading, 
    error,
    refresh: () => memberId && loadData(memberId)
  };
};