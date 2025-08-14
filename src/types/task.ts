import { Timestamp } from 'firebase/firestore';

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  productId: string;
  assignees: {
    id: string;
    name: string;
    avatar: string;
    role: string;
  }[];
  status: 'todo' | 'in-progress' | 'review' | 'testing' | 'approved' | 'staging' | 'production' | 'archived' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  startDate: Timestamp;
  dueDate: Timestamp;
  dependencies: string[];
  xpReward: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  progress: number;
  estimatedHours?: number;
  actualHours?: number;
  tags?: string[];
  attachments?: {
    name: string;
    url: string;
    type: string;
    size?: number;
    uploadedAt?: Timestamp;
  }[];
  checklist?: {
    id: string;
    text: string;
    completed: boolean;
    completedAt?: Timestamp;
    completedBy?: {
      id: string;
      name: string;
    };
  }[];
  comments?: {
    id: string;
    userId: string;
    userName: string;
    userAvatar: string;
    content: string;
    timestamp: Timestamp;
    mentions?: string[]; // IDs des utilisateurs mentionnés
    replyTo?: string; // ID du commentaire parent
  }[];
  metadata?: {
    sprintId?: string;
    complexity?: 'low' | 'medium' | 'high';
    storyPoints?: number;
    reviewers?: string[];
    testCases?: string[];
    deploymentId?: string;
    environmentId?: string;
    branchName?: string;
    pullRequestUrl?: string;
    customFields?: Record<string, string | number | boolean>;
  };
}

export const TASK_STATUS_LABELS: Record<Task['status'], string> = {
  todo: 'À faire',
  'in-progress': 'En cours',
  review: 'En revue',
  testing: 'En test',
  approved: 'Approuvé',
  staging: 'Pré-production',
  production: 'En production',
  archived: 'Archivé',
  done: 'Terminé'
};

export const TASK_STATUS_COLORS: Record<Task['status'], { bg: string; text: string }> = {
  todo: { bg: 'bg-gray-100 dark:bg-gray-700', text: 'text-gray-800 dark:text-gray-300' },
  'in-progress': { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-300' },
  review: { bg: 'bg-purple-100 dark:bg-purple-900', text: 'text-purple-800 dark:text-purple-300' },
  testing: { bg: 'bg-yellow-100 dark:bg-yellow-900', text: 'text-yellow-800 dark:text-yellow-300' },
  approved: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-300' },
  staging: { bg: 'bg-indigo-100 dark:bg-indigo-900', text: 'text-indigo-800 dark:text-indigo-300' },
  production: { bg: 'bg-teal-100 dark:bg-teal-900', text: 'text-teal-800 dark:text-teal-300' },
  archived: { bg: 'bg-orange-100 dark:bg-orange-900', text: 'text-orange-800 dark:text-orange-300' },
  done: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-300' }
};

export const TASK_STATUS_DESCRIPTIONS: Record<Task['status'], string> = {
  todo: 'Tâche à réaliser, pas encore démarrée',
  'in-progress': 'Tâche en cours de réalisation',
  review: 'Tâche terminée, en attente de validation',
  testing: 'Tâche en phase de test avant validation',
  approved: 'Tâche validée, prête pour le déploiement',
  staging: 'Tâche déployée en environnement de pré-production',
  production: 'Tâche déployée en environnement de production',
  archived: 'Tâche archivée après une période en production',
  done: 'Tâche terminée et finalisée'
};