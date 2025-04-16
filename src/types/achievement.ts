import { Timestamp } from 'firebase/firestore';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'daily' | 'weekly' | 'monthly' | 'special';
  total: number;
  progress: number;
  reward: {
    type: 'points' | 'badge' | 'level';
    value: number;
  };
  completed: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  completedAt?: Timestamp;
}

export interface AchievementProgress {
  taskCompletion: number;
  feedbackScore: number;
  teamContribution: number;
  innovationScore: number;
  productivity: number;
  quality: number;
  collaboration: number;
  innovation: number;
}