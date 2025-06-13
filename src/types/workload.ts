import type { Task } from './task';
import type { Product } from './product';

export interface WorkloadMetrics {
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  upcomingDeadlines: number;
  averageCompletion: number;
  workloadScore: number;
  efficiency: number;
  productivity: number;
  totalEstimatedHours: number;
  completedHours: number;
  effectiveCapacity: number;
  baseCapacity: number;
  skillsUsage: Array<{
    skill: string;
    usage: number;
  }>;
  involvedProjects: Product[];
  highPriorityTasks: number;
  xpEarned: number;
  currentTasks: Task[];
  recommendations: string[];
}