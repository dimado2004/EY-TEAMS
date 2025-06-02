export type UserRole = 'admin' | 'manager' | 'team_lead' | 'developer' | 'viewer' | 'superadmin';

export type Permission = 
  | 'manage_users' | 'manage_roles' | 'manage_teams' | 'manage_projects'
  | 'view_analytics' | 'manage_settings' | 'manage_billing' | 'manage_gamification'
  | 'manage_resources' | 'approve_timesheets' | 'view_gamification'
  | 'manage_team_projects' | 'assign_tasks' | 'view_team_analytics'
  | 'manage_team_resources' | 'view_projects' | 'manage_tasks'
  | 'submit_timesheets' | 'view_personal_analytics'
  | 'view_feedback' | 'submit_feedback';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  teamId?: string;
  managerId?: string; // ID du supérieur hiérarchique
  linkedMemberId?: string; // ID du membre d'équipe lié
  createdAt: string;
  lastLogin: string;
  isActive: boolean;
  permissions: Permission[];
  avatar?: string;
  location?: string;
  phone?: string;
  bio?: string;
  skills?: string[];
  points?: number;
  level?: number;
  badges?: any[];
  streak?: {
    current: number;
    longest: number;
    lastActive: string;
  };
  socialLinks?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
  };
  updatedAt?: string;
}

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  superadmin: [
    'manage_users',
    'manage_roles',
    'manage_teams',
    'manage_projects',
    'view_analytics',
    'manage_settings',
    'manage_billing',
    'manage_gamification'
  ],
  admin: [
    'manage_users',
    'manage_roles',
    'manage_teams',
    'manage_projects',
    'view_analytics',
    'manage_settings',
    'manage_billing',
    'manage_gamification'
  ],
  manager: [
    'manage_teams',
    'manage_projects',
    'view_analytics',
    'manage_resources',
    'approve_timesheets',
    'view_gamification'
  ],
  team_lead: [
    'manage_team_projects',
    'assign_tasks',
    'view_team_analytics',
    'manage_team_resources',
    'view_gamification'
  ],
  developer: [
    'view_projects',
    'manage_tasks',
    'submit_timesheets',
    'view_personal_analytics',
    'view_gamification'
  ],
  viewer: [
    'view_projects',
    'view_analytics',
    'view_feedback',
    'submit_feedback',
    'view_gamification'
  ]
};