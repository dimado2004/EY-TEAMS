import React from 'react';
import { Building2, Home, AlertTriangle, X } from 'lucide-react';
import type { AttendanceStatus } from '../../../types/attendance';

interface StatusDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onStatusSelect: (status: AttendanceStatus) => void;
  selectedDate: Date;
  currentStatus: AttendanceStatus | null;
}

const StatusDialog: React.FC<StatusDialogProps> = ({
  isOpen,
  onClose,
  onStatusSelect,
  selectedDate,
  currentStatus
}) => {
  if (!isOpen) return null;

  const handleStatusSelect = (type: AttendanceStatus['type']) => {
    onStatusSelect({
      type,
      date: selectedDate.toISOString(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm relative z-10">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold">Choisir un statut</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-2">
          <button
            onClick={() => handleStatusSelect('office')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
              currentStatus?.type === 'office' ? 'bg-green-50 dark:bg-green-900/20' : ''
            }`}
          >
            <Building2 className="w-5 h-5 text-green-500" />
            <div className="text-left">
              <div className="font-medium">Au bureau</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Présent sur site</div>
            </div>
          </button>
          <button
            onClick={() => handleStatusSelect('remote')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
              currentStatus?.type === 'remote' ? 'bg-blue-50 dark:bg-blue-900/20' : ''
            }`}
          >
            <Home className="w-5 h-5 text-blue-500" />
            <div className="text-left">
              <div className="font-medium">Télétravail</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Travail à distance</div>
            </div>
          </button>
          <button
            onClick={() => handleStatusSelect('absent')}
            className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
              currentStatus?.type === 'absent' ? 'bg-amber-50 dark:bg-amber-900/20' : ''
            }`}
          >
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <div className="text-left">
              <div className="font-medium">Absent</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Non disponible</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StatusDialog; 