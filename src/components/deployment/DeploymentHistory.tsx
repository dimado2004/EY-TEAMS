import React from 'react';
import { Calendar, Play, CheckCircle, XCircle } from 'lucide-react';
import type { Deployment } from '../../types/deployment';

interface DeploymentHistoryProps {
  history: Deployment['history'];
}

const DeploymentHistory: React.FC<DeploymentHistoryProps> = ({ history }) => {
  return (
    <div className="space-y-4">
      <h3 className="font-medium text-gray-900 dark:text-white text-lg mb-4">
        Historique du déploiement
      </h3>
      
      <div className="relative pl-6 border-l-2 border-gray-200 dark:border-gray-700">
        {/* Événements */}
        <div className="space-y-6">
          {history.map((event, index) => (
            <div key={index} className="relative">
              <div className={`absolute left-[-9px] top-0 w-4 h-4 rounded-full border-2 border-white dark:border-gray-800 ${
                event.status === 'deployed' ? 'bg-green-500 dark:bg-green-600' :
                event.status === 'in-progress' ? 'bg-blue-500 dark:bg-blue-600' :
                event.status === 'failed' ? 'bg-red-500 dark:bg-red-600' :
                event.status === 'cancelled' ? 'bg-gray-500 dark:bg-gray-600' :
                'bg-teal-500 dark:bg-teal-600'
              }`}></div>
              
              <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg p-4 ml-4">
                <div className="mb-2">
                  <div className="font-medium text-gray-900 dark:text-white">
                    {event.status === 'planned' ? (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-500" />
                        <span>Déploiement planifié</span>
                      </div>
                    ) : event.status === 'in-progress' ? (
                      <div className="flex items-center gap-2">
                        <Play className="w-4 h-4 text-blue-500" />
                        <span>Déploiement démarré</span>
                      </div>
                    ) : event.status === 'validating' ? (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-purple-500" />
                        <span>Validation en cours</span>
                      </div>
                    ) : event.status === 'deployed' ? (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>Déploiement réussi</span>
                      </div>
                    ) : event.status === 'cancelled' ? (
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-gray-500" />
                        <span>Déploiement annulé</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-red-500" />
                        <span>Déploiement échoué</span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{event.message}</p>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(event.timestamp.seconds * 1000).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DeploymentHistory;