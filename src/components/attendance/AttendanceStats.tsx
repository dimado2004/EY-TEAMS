import React from 'react';
import { Users, Building2, Home, AlertTriangle, Info } from 'lucide-react';

interface AttendanceStatsProps {
  stats: {
    total: number;
    office: number;
    remote: number;
    upcomingAbsences: number;
  };
  showInfoTooltip: string | null;
  onShowInfoTooltip: (key: string | null) => void;
}

const AttendanceStats: React.FC<AttendanceStatsProps> = ({
  stats,
  showInfoTooltip,
  onShowInfoTooltip
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-1.5 sm:gap-2 mb-2">
          <Users className="w-4 sm:w-5 h-4 sm:h-5" />
          <span className="text-sm sm:text-base">Total équipe</span>
          <button
            onClick={() => onShowInfoTooltip(showInfoTooltip === 'total' ? null : 'total')}
            className="ml-auto"
          >
            <Info className="w-3 sm:w-4 h-3 sm:h-4" />
          </button>
        </div>
        <div className="text-2xl sm:text-3xl font-bold">{stats.total}</div>
        {showInfoTooltip === 'total' && (
          <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
            Nombre total d'utilisateurs
          </div>
        )}
      </div>

      <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-1.5 sm:gap-2 mb-2">
          <Building2 className="w-4 sm:w-5 h-4 sm:h-5" />
          <span className="text-sm sm:text-base">Au bureau</span>
          <button
            onClick={() => onShowInfoTooltip(showInfoTooltip === 'office' ? null : 'office')}
            className="ml-auto"
          >
            <Info className="w-3 sm:w-4 h-3 sm:h-4" />
          </button>
        </div>
        <div className="text-2xl sm:text-3xl font-bold">{stats.office}</div>
        {showInfoTooltip === 'office' && (
          <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
            Utilisateurs présents au bureau aujourd'hui
          </div>
        )}
      </div>

      <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-1.5 sm:gap-2 mb-2">
          <Home className="w-4 sm:w-5 h-4 sm:h-5" />
          <span className="text-sm sm:text-base">En télétravail</span>
          <button
            onClick={() => onShowInfoTooltip(showInfoTooltip === 'remote' ? null : 'remote')}
            className="ml-auto"
          >
            <Info className="w-3 sm:w-4 h-3 sm:h-4" />
          </button>
        </div>
        <div className="text-2xl sm:text-3xl font-bold">{stats.remote}</div>
        {showInfoTooltip === 'remote' && (
          <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
            Utilisateurs en télétravail aujourd'hui
          </div>
        )}
      </div>

      <div className="bg-white/10 dark:bg-white/5 rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-1.5 sm:gap-2 mb-2">
          <AlertTriangle className="w-4 sm:w-5 h-4 sm:h-5" />
          <span className="text-sm sm:text-base">Absences</span>
          <button
            onClick={() => onShowInfoTooltip(showInfoTooltip === 'upcoming' ? null : 'upcoming')}
            className="ml-auto"
          >
            <Info className="w-3 sm:w-4 h-3 sm:h-4" />
          </button>
        </div>
        <div className="text-2xl sm:text-3xl font-bold">{stats.upcomingAbsences}</div>
        {showInfoTooltip === 'upcoming' && (
          <div className="mt-2 p-2 bg-black/20 dark:bg-white/10 rounded-lg text-xs">
            Absences prévues dans les 7 prochains jours
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceStats;