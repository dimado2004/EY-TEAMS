import { Timestamp } from 'firebase/firestore';

export interface CareerGoal {
  content: string;
  createdAt: Timestamp;
  completed?: boolean;
  completedAt?: Timestamp;
}

export interface Skill {
  name: string;
  currentLevel: number;
  targetLevel: number;
  progress: number;
  addedAt: Timestamp;
  updatedAt?: Timestamp;
}

export interface Training {
  id: string;
  name: string;
  provider: string;
  type: string;
  targetDate: string;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: Timestamp;
  completedAt?: Timestamp;
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
  createdAt: Timestamp;
}

export interface Mentorship {
  mentor?: string;
  mentees: string[];
  mentorRequest?: string;
}

export interface CareerDevelopment {
  id: string;
  userId: string;
  goals: {
    shortTerm: CareerGoal[];
    midTerm: CareerGoal[];
    longTerm: CareerGoal[];
  };
  skills: {
    current: string[];
    desired: Skill[];
  };
  trainings: {
    completed: Training[];
    planned: Training[];
  };
  certifications: {
    completed: Certification[];
    planned: {
      name: string;
      targetDate: string;
    }[];
  };
  mentorship: Mentorship;
  evaluations?: {
    date: Timestamp;
    score: number;
    feedback: string;
    evaluator: string;
  }[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export const TRAINING_TYPES = [
  'Online Course',
  'Workshop',
  'Conference',
  'Certificate Program',
  'Bootcamp',
  'Mentorship',
  'Project-based Learning',
  'In-person Training',
  'Webinar',
  'Self-study'
];