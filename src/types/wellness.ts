import { Timestamp } from 'firebase/firestore';

export type UserRole = 'user' | 'admin' | 'superadmin';

export interface WellnessSurvey {
  id: string;
  employeeId: string;
  date: Timestamp;
  responses: {
    workloadSatisfaction: number;
    stressLevel: number;
    teamSatisfaction: number;
    workLifeBalance: number;
    motivation: number;
  };
  comments?: string;
}

export interface WellnessStats {
  averageScores: {
    workloadSatisfaction: number;
    stressLevel: number;
    teamSatisfaction: number;
    workLifeBalance: number;
    motivation: number;
  };
  trends: {
    weekly: {
      direction: 'up' | 'down' | 'stable';
      percentage: number;
    };
    monthly: {
      direction: 'up' | 'down' | 'stable';
      percentage: number;
    };
  };
  recommendations: string[];
  wellnessScore: number;
}

export interface WellnessResource {
  id: string;
  title: string;
  description: string;
  category: string;
  content?: string;
  url?: string;
  tags: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface WellnessEvent {
  id: string;
  title: string;
  description: string;
  date: Timestamp;
  location: string;
  category: 'workshop' | 'activity' | 'challenge' | 'training';
  organizer: string;
  participants: string[];
  maxParticipants?: number;
  imageUrl?: string;
  registrationDeadline?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}