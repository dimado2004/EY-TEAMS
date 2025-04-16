import { Timestamp } from 'firebase/firestore';

export interface WellnessSurvey {
  id: string;
  employeeId: string;
  date: Timestamp;
  responses: {
    workloadSatisfaction: number; // 1-10
    stressLevel: number; // 1-10
    teamSatisfaction: number; // 1-10
    workLifeBalance: number; // 1-10
    motivation: number; // 1-10
  };
  comments?: string;
}

export interface WellnessResource {
  id: string;
  title: string;
  description: string;
  category: 'stress' | 'work-life-balance' | 'burnout-prevention' | 'mental-health' | 'physical-health' | 'team-building';
  url?: string;
  content?: string;
  tags: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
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

export interface WellnessTeamStats {
  averageScore: number;
  participation: number;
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
  workloadSatisfaction: number;
  stressLevel: number;
  teamSatisfaction: number;
  workLifeBalance: number;
  motivation: number;
  departmentComparison: {
    department: string;
    score: number;
  }[];
}

export interface WellnessEvent {
  id: string;
  title: string;
  description: string;
  date: Timestamp;
  location: string;
  organizer: string;
  category: 'workshop' | 'activity' | 'challenge' | 'training';
  participants: string[];
  maxParticipants?: number;
  imageUrl?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}