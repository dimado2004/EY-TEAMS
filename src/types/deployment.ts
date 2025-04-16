import { Timestamp } from 'firebase/firestore';
import { Task } from './task';

export interface DeploymentEnvironment {
  id: string;
  name: string;
  url: string;
  type: 'development' | 'staging' | 'production';
  isActive: boolean;
}

export interface DeploymentChecklist {
  id: string;
  title: string;
  items: {
    id: string;
    description: string;
    isRequired: boolean;
    completed: boolean;
    completedBy?: string;
    completedAt?: Timestamp;
  }[];
}

export interface Deployment {
  id: string;
  name: string;
  description: string;
  productId: string;
  tasks: {
    taskId: string;
    title: string;
    priority: Task['priority'];
  }[];
  status: 'planned' | 'in-progress' | 'validating' | 'deployed' | 'cancelled' | 'failed';
  environment: 'staging' | 'production';
  version: string;
  scheduledDate: Timestamp;
  deployedDate?: Timestamp;
  completedDate?: Timestamp;
  createdBy: string;
  approvedBy?: string[];
  history: {
    timestamp: Timestamp;
    status: Deployment['status'];
    userId: string;
    message: string;
  }[];
  checklist: {
    preDeployment: DeploymentChecklist;
    deployment: DeploymentChecklist;
    postDeployment: DeploymentChecklist;
  };
  rollbackPlan: string;
  metadata?: Record<string, any>;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export const DEPLOYMENT_STATUS_LABELS: Record<Deployment['status'], string> = {
  planned: 'Planifiée',
  'in-progress': 'En cours',
  validating: 'En validation',
  deployed: 'Déployée',
  cancelled: 'Annulée',
  failed: 'Échouée'
};

export const DEPLOYMENT_STATUS_COLORS: Record<Deployment['status'], { bg: string; text: string }> = {
  planned: { bg: 'bg-blue-100 dark:bg-blue-900/20', text: 'text-blue-800 dark:text-blue-300' },
  'in-progress': { bg: 'bg-yellow-100 dark:bg-yellow-900/20', text: 'text-yellow-800 dark:text-yellow-300' },
  validating: { bg: 'bg-purple-100 dark:bg-purple-900/20', text: 'text-purple-800 dark:text-purple-300' },
  deployed: { bg: 'bg-green-100 dark:bg-green-900/20', text: 'text-green-800 dark:text-green-300' },
  cancelled: { bg: 'bg-gray-100 dark:bg-gray-700/50', text: 'text-gray-800 dark:text-gray-300' },
  failed: { bg: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-800 dark:text-red-300' }
};