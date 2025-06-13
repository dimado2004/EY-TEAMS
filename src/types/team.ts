import { Timestamp } from 'firebase/firestore';

export interface Absence {
  id: string;
  type: 'vacation' | 'sick' | 'personal' | 'training' | 'other';
  startDate: Timestamp;
  endDate: Timestamp;
  hoursPerDay?: number; // Heures par jour (par défaut 8)
  description?: string;
  status: 'approved' | 'pending' | 'rejected';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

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
  weeklyCapacity?: number; // Capacité hebdomadaire en heures (par défaut 40)
  absences?: Absence[]; // Historique des absences/congés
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