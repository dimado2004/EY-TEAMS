import { 
  collection,
  query,
  orderBy,
  getDocs,
  where,
  Timestamp,
  startOf,
  endOf
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { TeamMember } from '../types/team';
import type { Task } from '../types/task';
import type { ActivityLog } from '../types/activityLog';
import { calculateWorkloadMetrics } from '../components/workload/utils';

export interface WorkloadHistoryPoint {
  date: string;
  workloadScore: number;
  taskCount: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
}

export interface GlobalWorkloadData {
  date: string;
  averageWorkload: number;
  overloadedCount: number;
  optimalCount: number;
  underutilizedCount: number;
  totalMembers: number;
  totalTasks: number;
  completedTasks: number;
}

export interface MemberWorkloadHistory {
  memberId: string;
  memberName: string;
  workloadHistory: WorkloadHistoryPoint[];
  currentWorkload: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  averageWorkload: number;
  peakWorkload: number;
  lowWorkload: number;
}

export const workloadAnalyticsService = {
  // Récupérer l'historique de charge de travail pour un membre spécifique
  async getMemberWorkloadHistory(
    memberId: string,
    timeframe: 'week' | 'month' | 'quarter'
  ): Promise<WorkloadHistoryPoint[]> {
    try {
      const days = timeframe === 'week' ? 7 : timeframe === 'month' ? 30 : 90;
      const history: WorkloadHistoryPoint[] = [];
      
      // Récupérer toutes les tâches assignées au membre
      const tasksQuery = query(
        collection(db, 'tasks'),
        where('assignees', 'array-contains', { id: memberId })
      );
      const tasksSnapshot = await getDocs(tasksQuery);
      const memberTasks = tasksSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];

      // Récupérer les logs d'activité liés aux tâches de ce membre
      const activityQuery = query(
        collection(db, 'activityLogs'),
        where('type', '==', 'task'),
        orderBy('timestamp', 'desc')
      );
      const activitySnapshot = await getDocs(activityQuery);
      const taskActivities = activitySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as ActivityLog))
        .filter(log => memberTasks.some(task => task.id === log.targetId));

      // Générer les points d'historique pour chaque jour
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        // Filtrer les tâches actives à cette date
        const activeTasks = memberTasks.filter(task => {
          const taskStart = task.startDate instanceof Timestamp 
            ? task.startDate.toDate() 
            : new Date(task.startDate);
          const taskEnd = task.dueDate instanceof Timestamp 
            ? task.dueDate.toDate() 
            : new Date(task.dueDate);
          
          return date >= taskStart && date <= taskEnd;
        });

        // Calculer les métriques pour cette date
        const taskCount = activeTasks.length;
        const completedTasks = activeTasks.filter(task => task.status === 'done').length;
        const inProgressTasks = activeTasks.filter(task => 
          ['in-progress', 'review', 'testing'].includes(task.status)
        ).length;
        const overdueTasks = activeTasks.filter(task => {
          const dueDate = task.dueDate instanceof Timestamp 
            ? task.dueDate.toDate() 
            : new Date(task.dueDate);
          return date > dueDate && task.status !== 'done';
        }).length;

        // Calculer le score de charge de travail basé sur les tâches actives
        const workloadScore = this.calculateWorkloadScoreForDate(
          activeTasks,
          date,
          taskActivities
        );

        history.push({
          date: date.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
          workloadScore: Math.round(workloadScore),
          taskCount,
          completedTasks,
          inProgressTasks,
          overdueTasks
        });
      }

      return history;
    } catch (error) {
      console.error('Error getting member workload history:', error);
      throw error;
    }
  },

  // Récupérer l'historique global de charge de travail
  async getGlobalWorkloadHistory(
    members: TeamMember[],
    timeframe: 'week' | 'month' | 'quarter'
  ): Promise<GlobalWorkloadData[]> {
    try {
      const days = timeframe === 'week' ? 7 : timeframe === 'month' ? 30 : 90;
      const history: GlobalWorkloadData[] = [];

      // Récupérer toutes les tâches
      const tasksQuery = query(collection(db, 'tasks'));
      const tasksSnapshot = await getDocs(tasksQuery);
      const allTasks = tasksSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];

      // Récupérer tous les logs d'activité
      const activityQuery = query(
        collection(db, 'activityLogs'),
        where('type', '==', 'task'),
        orderBy('timestamp', 'desc')
      );
      const activitySnapshot = await getDocs(activityQuery);
      const taskActivities = activitySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as ActivityLog));

      // Générer les points d'historique pour chaque jour
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];

        // Calculer les métriques globales pour cette date
        const memberWorkloads: number[] = [];
        let totalTasks = 0;
        let completedTasks = 0;

        for (const member of members) {
          const memberTasks = allTasks.filter(task => 
            task.assignees?.some(assignee => assignee.id === member.id)
          );

          const activeTasks = memberTasks.filter(task => {
            const taskStart = task.startDate instanceof Timestamp 
              ? task.startDate.toDate() 
              : new Date(task.startDate);
            const taskEnd = task.dueDate instanceof Timestamp 
              ? task.dueDate.toDate() 
              : new Date(task.dueDate);
            
            return date >= taskStart && date <= taskEnd;
          });

          const workloadScore = this.calculateWorkloadScoreForDate(
            activeTasks,
            date,
            taskActivities
          );

          memberWorkloads.push(workloadScore);
          totalTasks += activeTasks.length;
          completedTasks += activeTasks.filter(task => task.status === 'done').length;
        }

        const averageWorkload = memberWorkloads.length > 0 
          ? memberWorkloads.reduce((sum, score) => sum + score, 0) / memberWorkloads.length 
          : 0;

        const overloadedCount = memberWorkloads.filter(score => score >= 80).length;
        const optimalCount = memberWorkloads.filter(score => score >= 40 && score < 80).length;
        const underutilizedCount = memberWorkloads.filter(score => score < 40).length;

        history.push({
          date: date.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
          averageWorkload: Math.round(averageWorkload),
          overloadedCount,
          optimalCount,
          underutilizedCount,
          totalMembers: members.length,
          totalTasks,
          completedTasks
        });
      }

      return history;
    } catch (error) {
      console.error('Error getting global workload history:', error);
      throw error;
    }
  },

  // Récupérer l'historique complet pour tous les membres
  async getAllMembersWorkloadHistory(
    members: TeamMember[],
    tasks: Task[],
    timeframe: 'week' | 'month' | 'quarter'
  ): Promise<MemberWorkloadHistory[]> {
    try {
      const membersHistory: MemberWorkloadHistory[] = [];

      for (const member of members) {
        const memberTasks = tasks.filter(task => 
          task.assignees?.some(assignee => assignee.id === member.id)
        );

        const history = await this.getMemberWorkloadHistory(member.id, timeframe);
        const currentMetrics = calculateWorkloadMetrics(member, tasks, [], timeframe);

        // Calculer la tendance basée sur les 3 derniers points
        const recentScores = history.slice(-3).map(h => h.workloadScore);
        const trend = recentScores.length >= 3 
          ? (recentScores[2] > recentScores[0] ? 'increasing' : 
             recentScores[2] < recentScores[0] ? 'decreasing' : 'stable')
          : 'stable';

        // Calculer les statistiques
        const workloads = history.map(h => h.workloadScore);
        const averageWorkload = workloads.length > 0 
          ? workloads.reduce((sum, score) => sum + score, 0) / workloads.length 
          : 0;
        const peakWorkload = Math.max(...workloads, 0);
        const lowWorkload = Math.min(...workloads, 100);

        membersHistory.push({
          memberId: member.id,
          memberName: member.name,
          workloadHistory: history,
          currentWorkload: currentMetrics.workloadScore,
          trend,
          averageWorkload: Math.round(averageWorkload),
          peakWorkload,
          lowWorkload
        });
      }

      return membersHistory;
    } catch (error) {
      console.error('Error getting all members workload history:', error);
      throw error;
    }
  },

  // Calculer le score de charge de travail pour une date spécifique
  calculateWorkloadScoreForDate(
    tasks: Task[],
    date: Date,
    activities: ActivityLog[]
  ): number {
    if (tasks.length === 0) return 0;

    let score = 0;
    let totalWeight = 0;

    for (const task of tasks) {
      let weight = 1;

      // Pondération par priorité
      switch (task.priority) {
        case 'high':
          weight = 3;
          break;
        case 'medium':
          weight = 2;
          break;
        case 'low':
          weight = 1;
          break;
      }

      // Pondération par statut
      switch (task.status) {
        case 'in-progress':
          weight *= 1.5;
          break;
        case 'review':
          weight *= 1.2;
          break;
        case 'testing':
          weight *= 1.1;
          break;
        case 'done':
          weight *= 0.1; // Tâche terminée compte moins
          break;
      }

      // Pondération par urgence (proximité de la date limite)
      const dueDate = task.dueDate instanceof Timestamp 
        ? task.dueDate.toDate() 
        : new Date(task.dueDate);
      const daysUntilDue = Math.ceil((dueDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilDue < 0) {
        weight *= 2; // Tâche en retard
      } else if (daysUntilDue <= 3) {
        weight *= 1.5; // Tâche urgente
      } else if (daysUntilDue <= 7) {
        weight *= 1.2; // Tâche proche de la date limite
      }

      // Vérifier l'activité récente sur cette tâche
      const recentActivities = activities.filter(activity => 
        activity.targetId === task.id &&
        activity.timestamp instanceof Timestamp &&
        Math.abs(activity.timestamp.toDate().getTime() - date.getTime()) <= 24 * 60 * 60 * 1000 // 24h
      );

      if (recentActivities.length > 0) {
        weight *= 1.1; // Tâche avec activité récente
      }

      score += weight;
      totalWeight += weight;
    }

    // Normaliser le score entre 0 et 100
    const normalizedScore = totalWeight > 0 ? (score / totalWeight) * 100 : 0;
    return Math.min(100, Math.max(0, normalizedScore));
  }
};
