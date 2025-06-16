import React from 'react';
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
import { useLayout } from '../contexts/LayoutContext';
import NotificationCenter from './NotificationCenter';
import ThemeSwitch from './ThemeSwitch';
const DEFAULT_AVATAR = 'https://eyone.net/wp-content/uploads/2023/10/logo.png';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onTabChange }) => {
  const { signOut, userProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isSidebarOpen, toggleSidebar, isMobile } = useLayout();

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
      if (isMobile) {
        toggleSidebar();
      }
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

  return (
    <>
      {/* Overlay pour fermer la sidebar sur mobile */}
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 transition-opacity duration-300"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 w-64 bg-eyone-gray-dark dark:bg-gray-900 text-white transform transition-transform duration-300 ease-in-out z-40 flex flex-col ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* En-tête de la sidebar - Fixe */}
        <div className="flex-shrink-0 h-14 flex items-center px-3 border-b border-gray-700/50">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <img 
              src="https://cdn1.vc4a.com/media/2017/06/eyone-logo.png"
              alt="Eyone Logo"
              className="w-6 h-6 object-contain flex-shrink-0"
            />
            <span className="text-base font-semibold truncate">EY-TEAMS</span>
          </div>
          <div className="flex items-center gap-1">
            {!isMobile && (
              <>
                <div className="scale-90 origin-right">
                  <ThemeSwitch />
                </div>
                <div className="scale-90 origin-left">
                  <NotificationCenter />
                </div>
              </>
            )}
            <button
              onClick={toggleSidebar}
              className="p-1.5 hover:bg-white/10 rounded-lg transition-colors ml-1"
              aria-label="Fermer le menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Profil utilisateur - Fixe */}
        <div className="flex-shrink-0 p-3 bg-black/20 dark:bg-white/5 mx-3 mt-3 rounded-lg">
          <div className="flex items-center gap-2">
            <img
              src={userProfile?.avatar || DEFAULT_AVATAR}
              alt={userProfile?.displayName || 'Profile'}
              className="w-8 h-8 rounded-full object-cover border-2 border-eyone-orange flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="font-medium text-sm truncate" title={userProfile?.displayName || userProfile?.email}>
                {userProfile?.displayName || userProfile?.email}
              </div>
              <div className="text-xs text-gray-400 capitalize">{userProfile?.role || 'Utilisateur'}</div>
            </div>
          </div>
        </div>

        {/* Zone de défilement - Menu principal et fonctionnalités */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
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
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${color || ''}`} />
              <span className={`truncate ${color || ''}`}>{label}</span>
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
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="truncate">{label}</span>
              {external && <ChevronRight className="w-4 h-4 ml-auto flex-shrink-0" />}
            </button>
          ))}
        </nav>

        {/* Menu du bas - Fixe */}
        <div className="flex-shrink-0 border-t border-gray-700/50">
          <div className="p-3 space-y-1">
            {bottomMenuItems.map(({ icon: Icon, label, value, path }) => (
              <button
                key={value}
                onClick={() => handleNavigation(path, value)}
                className={`flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${
                  location.pathname === path 
                    ? 'bg-eyone-orange dark:bg-orange-600' 
                    : 'hover:bg-white/10 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full p-3 text-eyone-orange hover:bg-eyone-orange/10 hover:text-eyone-orange/90 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              <span className="truncate">Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Bouton pour ouvrir la sidebar */}
      <button
        onClick={toggleSidebar}
        className={`fixed top-4 left-4 p-2 bg-eyone-gray-dark dark:bg-gray-900 text-white rounded-lg shadow-lg hover:bg-gray-700 transition-all duration-300 z-20 ${
          !isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-label="Ouvrir le menu"
      >
        <Menu className="w-5 h-5" />
      </button>
    </>
  );
};

export default Sidebar;