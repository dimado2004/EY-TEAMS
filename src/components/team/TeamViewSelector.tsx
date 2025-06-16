import React from 'react';
import { Grid, List, Network } from 'lucide-react';

export type ViewMode = 'list' | 'grid' | 'org';

interface TeamViewSelectorProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

const TeamViewSelector: React.FC<TeamViewSelectorProps> = ({
  currentView,
  onViewChange
}) => {
  const views = [
    { id: 'list' as const, icon: List, label: 'Liste' },
    { id: 'grid' as const, icon: Grid, label: 'Grille' },
    { id: 'org' as const, icon: Network, label: 'Org.' }
  ];

  return (
    <div className="flex items-center gap-1 bg-white dark:bg-gray-800 rounded-lg shadow p-1">
      {views.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          onClick={() => onViewChange(id)}
          className={`flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-colors text-sm ${
            currentView === id
              ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
          }`}
          title={label}
        >
          <Icon className="w-4 h-4" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
};

export default TeamViewSelector;