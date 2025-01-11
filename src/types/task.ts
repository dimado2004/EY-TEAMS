import { Timestamp } from 'firebase/firestore';

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  productId: string;
  assigneeId: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high';
  startDate: Timestamp;
  dueDate: Timestamp;
  dependencies: string[];
  xpReward: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}