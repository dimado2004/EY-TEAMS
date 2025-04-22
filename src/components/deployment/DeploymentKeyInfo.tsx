import React from 'react';
import { Calendar, CheckSquare, Tag, Users } from 'lucide-react';
import type { Deployment } from '../../types/deployment';

interface DeploymentKeyInfoProps {
  deployment: Deployment;
}

const DeploymentKeyInfo: React.FC<DeploymentKeyInfoProps> = ({ deployment }) => {
  return (
    <div className="p-4 md:p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Tag className="w-4 h-4" />
            <span className="text-sm">Version</span>
          </div>
          <div className="text-lg font-semibold text-gray-900 dark:text-white">
            {deployment.version}
          </div>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">Date planifiée</span>
          </div>
          <div className="text-lg font-semibold text-gray-900 dark:text-white">
            {new Date(deployment.scheduledDate.seconds * 1000).toLocaleDateString()}
          </div>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Users className="w-4 h-4" />
            <span className="text-sm">Créé par</span>
          </div>
          <div className="text-lg font-semibold text-gray-900 dark:text-white">
            {deployment.createdBy}
          </div>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <CheckSquare className="w-4 h-4" />
            <span className="text-sm">Tâches</span>
          </div>
          <div className="text-lg font-semibold text-gray-900 dark:text-white">
            {deployment.tasks.length}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeploymentKeyInfo;