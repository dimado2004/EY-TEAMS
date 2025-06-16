import { User as FirebaseUser } from 'firebase/auth';

export type UserRole = 'viewer' | 'developer' | 'team_lead' | 'manager' | 'admin';

export interface User extends FirebaseUser {
  teamId?: string;
  teamName?: string;
  displayName: string | null;
  email: string | null;
  uid: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  teamId?: string;
  teamName?: string;
  role?: UserRole;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type Permission = 
  | 'manage_users' | 'manage_roles' | 'manage_teams' | 'manage_projects'
  | 'view_analytics' | 'manage_settings' | 'manage_billing' | 'manage_gamification'
  | 'manage_resources' | 'approve_timesheets' | 'view_gamification'
  | 'manage_team_projects' | 'assign_tasks' | 'view_team_analytics'
  | 'manage_team_resources' | 'view_projects' | 'manage_tasks'
  | 'submit_timesheets' | 'view_personal_analytics'
  | 'view_feedback' | 'submit_feedback';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  viewer: [
    'view_projects',
    'view_analytics',
    'view_feedback',
    'submit_feedback',
    'view_gamification'
  ],
  developer: [
    // Hérite de viewer
    'view_projects',
    'view_analytics',
    'view_feedback',
    'submit_feedback',
    'view_gamification',
    // Permissions spécifiques
    'manage_tasks',
    'submit_timesheets',
    'view_personal_analytics'
  ],
  team_lead: [
    // Hérite de developer
    'view_projects',
    'view_analytics',
    'view_feedback',
    'submit_feedback',
    'view_gamification',
    'manage_tasks',
    'submit_timesheets',
    'view_personal_analytics',
    // Permissions spécifiques
    'manage_team_projects',
    'assign_tasks',
    'view_team_analytics',
    'manage_team_resources'
  ],
  manager: [
    // Hérite de team_lead
    'view_projects',
    'view_analytics',
    'view_feedback',
    'submit_feedback',
    'view_gamification',
    'manage_tasks',
    'submit_timesheets',
    'view_personal_analytics',
    'manage_team_projects',
    'assign_tasks',
    'view_team_analytics',
    'manage_team_resources',
    // Permissions spécifiques
    'manage_teams',
    'manage_projects',
    'manage_resources',
    'approve_timesheets'
  ],
  admin: [
    // Hérite de manager
    'view_projects',
    'view_analytics',
    'view_feedback',
    'submit_feedback',
    'view_gamification',
    'manage_tasks',
    'submit_timesheets',
    'view_personal_analytics',
    'manage_team_projects',
    'assign_tasks',
    'view_team_analytics',
    'manage_team_resources',
    'manage_teams',
    'manage_projects',
    'manage_resources',
    'approve_timesheets',
    // Permissions spécifiques
    'manage_settings',
    'manage_billing',
    'manage_gamification'
  ],
  superadmin: [
    // Hérite de admin
    'view_projects',
    'view_analytics',
    'view_feedback',
    'submit_feedback',
    'view_gamification',
    'manage_tasks',
    'submit_timesheets',
    'view_personal_analytics',
    'manage_team_projects',
    'assign_tasks',
    'view_team_analytics',
    'manage_team_resources',
    'manage_teams',
    'manage_projects',
    'manage_resources',
    'approve_timesheets',
    'manage_users',
    'manage_roles',
    'manage_settings',
    'manage_billing',
    'manage_gamification'
  ]
};