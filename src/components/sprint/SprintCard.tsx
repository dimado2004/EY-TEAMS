import React from 'react';
import { Clock, Eye, Edit2, Trash2, CheckSquare, Flag } from 'lucide-react';
import type { Sprint } from '../../types/sprint';
import { SPRINT_STATUS_COLORS, SPRINT_STATUS_LABELS } from '../../types/sprint';

interface SprintCardProps {
  sprint: Sprint;
  isViewer: boolean;
  isSuperAdmin: boolean;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const SprintCard: React.FC<SprintCardProps> = ({
  sprint,
  isViewer,
  isSuperAdmin,
  onView,
  onEdit,
  onDelete
}) => {

  const formatDate = (timestamp: any) => {
    try {
      if (typeof timestamp?.toDate === 'function') {
        return timestamp.toDate().toLocaleDateString();
      }
      return new Date(timestamp).toLocaleDateString();
    } catch {
      return 'Date invalide';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
      <div className="p-4">

        {/* HEADER */}
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white">
              {sprint.name}
            </h3>
            {sprint.goal && (
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                {sprint.goal}
              </p>
            )}
          </div>

          <span
            className={`px-2 py-1 rounded-full text-xs ${
              SPRINT_STATUS_COLORS[sprint.status]?.bg ||
              'bg-gray-100 dark:bg-gray-700'
            } ${
              SPRINT_STATUS_COLORS[sprint.status]?.text ||
              'text-gray-700 dark:text-gray-200'
            }`}
          >
            {SPRINT_STATUS_LABELS[sprint.status] || sprint.status}
          </span>
        </div>

        {/* DATES */}
        <div className="mt-4 space-y-2 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Début : {formatDate(sprint.startDate)}</span>
          </div>

          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4" />
            <span>Fin : {formatDate(sprint.endDate)}</span>
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            onClick={onView}
            className="p-1 text-gray-400 hover:text-blue-600 dark:text-gray-500 dark:hover:text-blue-400 rounded-lg"
            title="Voir"
          >
            <Eye className="w-4 h-4" />
          </button>

          {!isViewer && (
            <button
              onClick={onEdit}
              className="p-1 text-gray-400 hover:text-green-600 dark:text-gray-500 dark:hover:text-green-400 rounded-lg"
              title="Modifier"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          )}

          {isSuperAdmin && (
            <button
              onClick={onDelete}
              className="p-1 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 rounded-lg"
              title="Supprimer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SprintCard;
