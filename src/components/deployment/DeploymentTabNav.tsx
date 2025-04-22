import React from 'react';

interface DeploymentTabNavProps {
  activeTab: 'overview' | 'checklist' | 'history';
  setActiveTab: (tab: 'overview' | 'checklist' | 'history') => void;
}

const DeploymentTabNav: React.FC<DeploymentTabNavProps> = ({
  activeTab,
  setActiveTab
}) => {
  return (
    <div className="flex border-b border-gray-200 dark:border-gray-700">
      <button
        className={`px-4 py-3 font-medium text-sm border-b-2 ${
          activeTab === 'overview'
            ? 'text-teal-600 dark:text-teal-400 border-teal-600 dark:border-teal-400'
            : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
        }`}
        onClick={() => setActiveTab('overview')}
      >
        Tâches à déployer
      </button>
      <button
        className={`px-4 py-3 font-medium text-sm border-b-2 ${
          activeTab === 'checklist'
            ? 'text-teal-600 dark:text-teal-400 border-teal-600 dark:border-teal-400'
            : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
        }`}
        onClick={() => setActiveTab('checklist')}
      >
        Checklist
      </button>
      <button
        className={`px-4 py-3 font-medium text-sm border-b-2 ${
          activeTab === 'history'
            ? 'text-teal-600 dark:text-teal-400 border-teal-600 dark:border-teal-400'
            : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
        }`}
        onClick={() => setActiveTab('history')}
      >
        Historique
      </button>
    </div>
  );
};

export default DeploymentTabNav;