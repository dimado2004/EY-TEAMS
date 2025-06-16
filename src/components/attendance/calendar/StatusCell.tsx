import React from 'react';
import { Building2, Home, AlertTriangle } from 'lucide-react';
import type { AttendanceStatus } from '../../../types/attendance';

interface StatusCellProps {
  status: AttendanceStatus | null;
  onClick: () => void;
  isToday?: boolean;
}

const StatusCell: React.FC<StatusCellProps> = ({ status, onClick, isToday = false }) => {
  const getStatusIcon = () => {
    if (!status) return null;
    switch (status.type) {
      case 'office':
        return <Building2 className="w-4 sm:w-5 h-4 sm:h-5 text-green-500" />;
      case 'remote':
        return <Home className="w-4 sm:w-5 h-4 sm:h-5 text-blue-500" />;
      case 'absent':
        return <AlertTriangle className="w-4 sm:w-5 h-4 sm:h-5 text-amber-500" />;
      default:
        return null;
    }
  };

  const getStatusLabel = () => {
    if (!status) return 'Non défini';
    switch (status.type) {
      case 'office':
        return 'Au bureau';
      case 'remote':
        return 'Télétravail';
      case 'absent':
        return 'Absent';
      default:
        return 'Non défini';
    }
  };

  return (
    <button
      onClick={onClick}
      className={`w-full h-full min-h-[4rem] flex flex-col items-center justify-center gap-1 p-2 sm:p-3 hover:bg-white/5 transition-colors ${
        isToday ? 'bg-blue-600/10' : ''
      }`}
      title={getStatusLabel()}
    >
      {getStatusIcon()}
      <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
        {getStatusLabel()}
      </span>
      {status?.note && (
        <span className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-full hidden sm:block">
          {status.note}
        </span>
      )}
    </button>
  );
};

export default StatusCell; 