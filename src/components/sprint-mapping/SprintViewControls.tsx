import React from 'react';
import { List, GitBranch, Maximize2, Minimize2, Table } from 'lucide-react';

interface SprintViewControlsProps {
  viewMode: 'list' | 'graph' | 'table';
  onViewModeChange: (mode: 'list' | 'graph' | 'table') => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const SprintViewControls: React.FC<SprintViewControlsProps> = ({
  viewMode,
  onViewModeChange,
  isFullscreen,
  onToggleFullscreen
}) => {
  return (
    <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-1">
      
      {/* LIST VIEW */}
      <button 
        className={`flex items-center gap-1 px-3 py-2 rounded-lg ${
          viewMode === 'list' 
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' 
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
        }`}
        onClick={() => onViewModeChange('list')}
        title="Vue liste"
      >
        <List className="w-4 h-4" />
        <span>Liste</span>
      </button>

      {/* GRAPH / MAPPING VIEW */}
      <button 
        className={`flex items-center gap-1 px-3 py-2 rounded-lg ${
          viewMode === 'graph' 
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' 
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
        }`}
        onClick={() => onViewModeChange('graph')}
        title="Vue Sprint Mapping"
      >
        <GitBranch className="w-4 h-4" />
        <span>Graphique</span>
      </button>

      {/* TABLE VIEW */}
      <button 
        className={`flex items-center gap-1 px-3 py-2 rounded-lg ${
          viewMode === 'table' 
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' 
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
        }`}
        onClick={() => onViewModeChange('table')}
        title="Vue tableau"
      >
        <Table className="w-4 h-4" />
        <span>Tableau</span>
      </button>

      {/* FULLSCREEN */}
      <button 
        className="flex items-center gap-1 px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg"
        onClick={onToggleFullscreen}
        title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
      >
        {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        <span>{isFullscreen ? "Réduire" : "Plein écran"}</span>
      </button>

    </div>
  );
};

export default SprintViewControls;
