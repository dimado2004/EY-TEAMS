import { Timestamp } from 'firebase/firestore';

export interface ActivityLog {
  id: string;
  type: 'task' | 'project' | 'feedback' | 'achievement' | 'user' | 'settings';
  action: 'create' | 'update' | 'delete' | 'complete' | 'award' | 'assign';
  userId: string;
  userName: string;
  userAvatar: string;
  targetId: string;
  targetName: string;
  details: string;
  timestamp: Timestamp;
  metadata?: Record<string, any>;
}