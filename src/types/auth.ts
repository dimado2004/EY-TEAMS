export type UserRole = 'admin' | 'manager' | 'team_lead' | 'developer' | 'viewer' | 'superadmin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  teamId?: string;
  createdAt: string;
  lastLogin: string;
  isActive: boolean;
  permissions: string[];
  avatar?: string;
  location?: string;
  phone?: string;
  bio?: string;
  skills?: string[];
  socialLinks?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
  };
  updatedAt?: string;
}

export const ROLE_PERMISSIONS = {
  superadmin: [
    'manage_users',
    'manage_roles',
    'manage_teams',
    'manage_projects',
    'view_analytics',
    'manage_settings',
    'manage_billing'
  ],
  admin: [
    'manage_users',
    'manage_roles',
    'manage_teams',
    'manage_projects',
    'view_analytics',
    'manage_settings',
    'manage_billing'
  ],
  manager: [
    'manage_teams',
    'manage_projects',
    'view_analytics',
    'manage_resources',
    'approve_timesheets'
  ],
  team_lead: [
    'manage_team_projects',
    'assign_tasks',
    'view_team_analytics',
    'manage_team_resources'
  ],
  developer: [
    'view_projects',
    'manage_tasks',
    'submit_timesheets',
    'view_personal_analytics'
  ],
  viewer: [
    'view_projects',
    'view_analytics',
    'view_feedback',
    'submit_feedback'
  ]
} as const;