import React from 'react';

interface ChecklistItemProps {
  id: string;
  description: string;
  isRequired: boolean;
  completed: boolean;
  completedBy?: string;
  completedAt?: { seconds: number; nanoseconds: number };
  onToggle: () => void;
  disabled: boolean;
}

const ChecklistItem: React.FC<ChecklistItemProps> = ({
  id,
  description,
  isRequired,
  completed,
  completedBy,
  completedAt,
  onToggle,
  disabled
}) => {
  return (
    <div className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
      <div className="pt-0.5">
        <input
          type="checkbox"
          checked={completed}
          onChange={onToggle}
          className="h-5 w-5 rounded border-gray-300 text-teal-600 focus:ring-teal-500 disabled:opacity-50"
          disabled={disabled}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-sm text-gray-900 dark:text-white break-words">{description}</span>
          {isRequired && (
            <span className="ml-1 text-xs px-1.5 py-0.5 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 rounded">
              Requis
            </span>
          )}
        </div>
        {completed && completedBy && (
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Complété par {completedBy} le {completedAt && new Date(completedAt.seconds * 1000).toLocaleString()}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChecklistItem;