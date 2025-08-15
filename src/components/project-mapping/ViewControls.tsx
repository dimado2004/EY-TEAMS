import React from 'react';
import { Grid, GitBranch, Maximize2, Minimize2, Table } from 'lucide-react';

interface ViewControlsProps {
  viewMode: 'list' | 'schematic' | 'table';
  onViewModeChange: (mode: 'list' | 'schematic' | 'table') => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const ViewControls: React.FC<ViewControlsProps> = ({
  viewMode,
  onViewModeChange,
  isFullscreen,
  onToggleFullscreen
}) => {
  return (
    <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg shadow-md p-1">
      <button 
        className={`flex items-center gap-1 px-3 py-2 rounded-lg ${
          viewMode === 'list' 
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' 
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
        }`}
        onClick={() => onViewModeChange('list')}
        title="Vue liste"
      >
        <Grid className="w-4 h-4" />
        <span>Liste</span>
      </button>
      
      <button 
        className={`flex items-center gap-1 px-3 py-2 rounded-lg ${
          viewMode === 'schematic' 
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' 
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
        }`}
        onClick={() => onViewModeChange('schematic')}
        title="Vue schématique"
      >
        <GitBranch className="w-4 h-4" />
        <span>Schéma</span>
      </button>
      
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

export default ViewControls;