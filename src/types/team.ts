import { Timestamp } from 'firebase/firestore';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  level: number;
  points: number;
  badges: string[];
  skills: string[];
  managerId?: string; // ID du supérieur hiérarchique
  linkedUserId?: string; // ID de l'utilisateur lié
  createdAt: Timestamp;
  updatedAt: Timestamp;
}