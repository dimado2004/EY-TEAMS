import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  Users, 
  Calendar, 
  Settings, 
  CheckSquare, 
  UserPlus, 
  Briefcase, 
  Trophy, 
  Brain, 
  Heart, 
  MessageSquare,
  ChevronRight,
  LogOut,
  Package,
  Shield,
  BookOpen,
  Activity,
  Clock,
  Zap,
  Rocket,
  Menu,
  X,
} from 'lucide-react';
// Import the Sprint icon correctly as a default export
import Sprint from '../icons/Sprint';
import { useAuth } from '../contexts/AuthContext';
import NotificationCenter from './NotificationCenter';
import ThemeSwitch from './ThemeSwitch';
const DEFAULT_AVATAR = 'https://eyone.net/wp-content/uploads/2023/10/logo.png';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onCollapsedChange?: (isCollapsed: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onTabChange, onCollapsedChange }) => {
  const { signOut, userProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isViewer = userProfile?.role === 'viewer';

  const mainMenuItems = [
    { icon: Home, label: 'Dashboard', value: 'dashboard', path: '/' },
    { icon: Package, label: 'Produits', value: 'products', path: '/products' },
    { icon: Users, label: 'Team', value: 'team', path: '/team' },
    { icon: CheckSquare, label: 'Tasks', value: 'tasks', path: '/tasks' },
    { icon: Zap, label: 'Task Force', value: 'taskforce', path: '/taskforce', color: 'text-red-500 dark:text-red-400' },
    ...(!isViewer ? [{ icon: Briefcase, label: 'Charge de travail', value: 'workload', path: '/workload' }] : []),
    ...(!isViewer ? [{ icon: Rocket, label: 'Mise en prod', value: 'deployment', path: '/deployment' }] : []),
    { icon: Activity, label: 'Journaux d\'Activités', value: 'activity-logs', path: '/activity-logs' },
    { icon: Clock, label: 'Présences', value: 'attendance', path: '/attendance' },
    { icon: Sprint, label: 'Sprints', value: 'sprints', path: '/sprints' },
  ];

  const featureMenuItems = [
    { icon: Trophy, label: 'Gamification', value: 'gamification', path: '/gamification' },
    ...(!isViewer ? [{ icon: Brain, label: 'Développement', value: 'career', path: '/career' }] : []),
    ...(!isViewer ? [{ icon: MessageSquare, label: 'Feedback', value: 'feedback', path: '/feedback' }] : []),
    { icon: Heart, label: 'Bien-être', value: 'wellness', path: '/wellness' },
    ...(!isViewer ? [{ icon: Calendar, label: 'Calendar', value: 'calendar', path: '/calendar' }] : []),
    { 
      icon: BookOpen, 
      label: 'Wiki Eyone', 
      value: 'wiki', 
      path: 'https://wiki.eyone.net',
      external: true 
    },
  ];

  const bottomMenuItems = [
    { icon: UserPlus, label: 'Invite Team', value: 'invite', path: '/invite', allowedRoles: ['superadmin', 'admin', 'manager'] },
    { icon: Shield, label: 'Gestion Utilisateurs', value: 'users', path: '/settings/users', allowedRoles: ['superadmin'] },
    { icon: Settings, label: 'Settings', value: 'settings', path: '/settings/user', allowedRoles: ['superadmin', 'admin', 'manager', 'team_lead', 'developer', 'viewer'] },
  ].filter(item => item.allowedRoles.includes(userProfile?.role || ''));

  const handleNavigation = (path: string, value: string, external?: boolean) => {
    if (external) {
      window.open(path, '_blank');
    } else {
      navigate(path);
      onTabChange(value);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  const handleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    onCollapsedChange?.(newState);
  };

  return (
    <>
      <div className={`bg-eyone-gray-dark dark:bg-gray-900 h-screen fixed left-0 top-0 text-white p-4 flex flex-col transition-all duration-300 ${
        isCollapsed ? '-translate-x-full' : 'translate-x-0'
      } w-64 z-20`}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <img 
              src="https://cdn1.vc4a.com/media/2017/06/eyone-logo.png"
              alt="Eyone Logo"
              className="w-8 h-8 object-contain"
            />
            <span className="text-xl font-bold">EY-TEAMS</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeSwitch />
            <NotificationCenter />
            <button
              onClick={handleCollapse}
              className="p-1 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Profil utilisateur */}
        <div className={`mb-6 p-4 bg-black/20 dark:bg-white/5 rounded-lg ${
          isCollapsed ? 'px-2' : ''
        }`}>
          <div className="flex items-center gap-3">
            <img
              src={userProfile?.avatar || DEFAULT_AVATAR}
              alt={userProfile?.displayName || 'Profile'}
              className="w-10 h-10 rounded-full object-cover border-2 border-eyone-orange"
            />
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="font-medium truncate" title={userProfile?.displayName || userProfile?.email}>
                  {userProfile?.displayName || userProfile?.email}
                </div>
                <div className="text-sm text-gray-400 capitalize">{userProfile?.role || 'Utilisateur'}</div>
              </div>
            )}
          </div>
        </div>
        
        <nav className="space-y-2 flex-1 overflow-y-auto">
          {/* Menu principal */}
          {mainMenuItems.map(({ icon: Icon, label, value, path, color }) => (
            <button
              key={value}
              onClick={() => handleNavigation(path, value)}
              className={`flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${
                location.pathname === path 
                  ? 'bg-eyone-orange dark:bg-orange-600' 
                  : 'hover:bg-white/10 dark:hover:bg-white/5'
              }`}
              title={isCollapsed ? label : undefined}
            >
              <Icon className={`w-5 h-5 ${color || ''}`} />
              {!isCollapsed && <span className={color || ''}>{label}</span>}
            </button>
          ))}

          {/* Fonctionnalités additionnelles */}
          {featureMenuItems.map(({ icon: Icon, label, value, path, external }) => (
            <button
              key={value}
              onClick={() => handleNavigation(path, value, external)}
              className={`flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${
                location.pathname === path 
                  ? 'bg-eyone-orange dark:bg-orange-600' 
                  : 'hover:bg-white/10 dark:hover:bg-white/5'
              }`}
              title={isCollapsed ? label : undefined}
            >
              <Icon className="w-5 h-5" />
              {!isCollapsed && (
                <>
                  <span>{label}</span>
                  {external && <ChevronRight className="w-4 h-4 ml-auto" />}
                </>
              )}
            </button>
          ))}
        </nav>

        <div className="pt-4 space-y-2 border-t border-gray-700 dark:border-gray-800">
          {bottomMenuItems.map(({ icon: Icon, label, value, path }) => (
            <button
              key={value}
              onClick={() => handleNavigation(path, value)}
              className={`flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${
                location.pathname === path 
                  ? 'bg-eyone-orange dark:bg-orange-600' 
                  : 'hover:bg-white/10 dark:hover:bg-white/5'
              }`}
              title={isCollapsed ? label : undefined}
            >
              <Icon className="w-5 h-5" />
              {!isCollapsed && <span>{label}</span>}
            </button>
          ))}
          
          {/* Bouton de déconnexion */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full p-3 text-eyone-orange hover:bg-eyone-orange/10 hover:text-eyone-orange/90 rounded-lg transition-colors"
            title={isCollapsed ? 'Déconnexion' : undefined}
          >
            <LogOut className="w-5 h-5" />
            {!isCollapsed && <span>Déconnexion</span>}
          </button>
        </div>
      </div>

      {/* Bouton flottant pour réouvrir la sidebar */}
      <button
        onClick={handleCollapse}
        className={`fixed top-4 left-4 z-30 p-2 bg-eyone-gray-dark dark:bg-gray-900 text-white rounded-lg shadow-lg hover:bg-gray-700 transition-all duration-300 ${
          isCollapsed ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <Menu className="w-5 h-5" />
      </button>
    </>
  );
};

export default Sidebar;