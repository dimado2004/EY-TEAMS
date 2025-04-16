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
  groupIds?: string[]; // IDs des groupes auxquels le membre appartient
  createdAt: Timestamp;
  updatedAt: Timestamp;
  streak?: {
    current: number;
    longest: number;
    lastActive: string;
  };
}

export interface TeamGroup {
  id: string;
  name: string;
  description?: string;
  members: string[]; // Array of member IDs
  leaderId?: string; // ID du responsable du groupe
  color: string; // Pour la distinction visuelle
  icon?: string;
  photoUrl?: string; // URL de la photo du groupe
  createdAt: Timestamp;
  updatedAt: Timestamp;
}