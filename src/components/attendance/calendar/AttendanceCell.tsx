import React from 'react';
import { Building2, Home, X, HelpCircle } from 'lucide-react';
import type { WorkMode } from '../../../types/attendance';

interface AttendanceCellProps {
  status: WorkMode | 'undefined';
}

const AttendanceCell: React.FC<AttendanceCellProps> = ({ status }) => {
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
      status === 'office' 
        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' 
        : status === 'remote' 
        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
        : status === 'off' 
        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' 
        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
    }`}>
      {status === 'office' ? (
        <>
          <Building2 className="w-4 h-4" />
          <span>Bureau</span>
        </>
      ) : status === 'remote' ? (
        <>
          <Home className="w-4 h-4" />
          <span>Télétravail</span>
        </>
      ) : status === 'off' ? (
        <>
          <X className="w-4 h-4" />
          <span>Absent</span>
        </>
      ) : (
        <>
          <HelpCircle className="w-4 h-4" />
          <span>À définir</span>
        </>
      )}
    </div>
  );
};

export default AttendanceCell;