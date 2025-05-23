import { Timestamp } from 'firebase/firestore';

export interface Sprint {
  id: string;
  name: string;
  goal: string;
  productId: string; // Main product ID
  startDate: Timestamp;
  endDate: Timestamp;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  capacity: number; // Total story points ou heures estimées pour le sprint
  progress: number; // Pourcentage de progression
  tasks: {
    taskId: string;
    title: string;
    storyPoints: number;
    status: string;
    assigneeId?: string;
  }[];
  retrospective?: {
    wentWell: string[];
    toImprove: string[];
    actionItems: string[];
  };
  metadata?: {
    additionalProductIds?: string[]; // Additional products involved in the sprint
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface SprintSummary {
  id: string;
  name: string;
  productId: string;
  startDate: Timestamp;
  endDate: Timestamp;
  status: Sprint['status'];
  progress: number;
  taskCount: number;
  completedTaskCount: number;
}

export const SPRINT_STATUS_LABELS: Record<Sprint['status'], string> = {
  planning: 'En planification',
  active: 'En cours',
  completed: 'Terminé',
  cancelled: 'Annulé'
};

export const SPRINT_STATUS_COLORS: Record<Sprint['status'], { bg: string; text: string }> = {
  planning: { bg: 'bg-blue-100 dark:bg-blue-900/20', text: 'text-blue-800 dark:text-blue-300' },
  active: { bg: 'bg-green-100 dark:bg-green-900/20', text: 'text-green-800 dark:text-green-300' },
  completed: { bg: 'bg-purple-100 dark:bg-purple-900/20', text: 'text-purple-800 dark:text-purple-300' },
  cancelled: { bg: 'bg-gray-100 dark:bg-gray-700/50', text: 'text-gray-800 dark:text-gray-300' }
};