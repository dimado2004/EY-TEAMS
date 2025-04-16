import React from 'react';
import { Monitor, Package, Grid3X3, Key, Database, Cloud, Plus } from 'lucide-react';
import type { ResourceType } from '../../types/resource';
import { RESOURCE_TYPE_LABELS } from '../../types/resource';

interface QuickCreateButtonsProps {
  onCreateResource: () => void;
}

const QuickCreateButtons: React.FC<QuickCreateButtonsProps> = ({ onCreateResource }) => {
  const resourceTypes = [
    { type: 'hardware', icon: Monitor, color: 'blue' },
    { type: 'software', icon: Package, color: 'purple' },
    { type: 'service', icon: Grid3X3, color: 'teal' },
    { type: 'license', icon: Key, color: 'amber' },
    { type: 'virtual-machine', icon: Database, color: 'indigo' },
    { type: 'cloud', icon: Cloud, color: 'sky' }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <Plus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        Création rapide
      </h3>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {resourceTypes.map(({ type, icon: Icon, color }) => (
          <button
            key={type}
            onClick={onCreateResource}
            className="flex flex-col items-center p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800 transition-all"
          >
            <Icon className={`w-8 h-8 text-${color}-600 dark:text-${color}-400 mb-2`} />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {RESOURCE_TYPE_LABELS[type as ResourceType]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickCreateButtons;