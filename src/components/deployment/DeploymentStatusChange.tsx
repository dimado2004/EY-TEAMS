import React from 'react';
import type { Deployment } from '../../types/deployment';
import { DEPLOYMENT_STATUS_LABELS } from '../../types/deployment';

interface DeploymentStatusChangeProps {
  showStatusInput: boolean;
  statusMessage: string;
  onStatusMessageChange: (message: string) => void;
  onSubmitStatusChange: () => void;
  onCancelStatusChange: () => void;
  statusToChange: Deployment['status'] | null;
}

const DeploymentStatusChange: React.FC<DeploymentStatusChangeProps> = ({
  showStatusInput,
  statusMessage,
  onStatusMessageChange,
  onSubmitStatusChange,
  onCancelStatusChange,
  statusToChange
}) => {
  if (!showStatusInput) return null;

  return (
    <div className="mt-4 p-3 md:p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-lg">
      <h3 className="font-medium text-gray-900 dark:text-white text-sm mb-2">
        Veuillez fournir un commentaire pour ce changement de statut
      </h3>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={statusMessage}
          onChange={(e) => onStatusMessageChange(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:bg-gray-700 dark:text-white"
          placeholder="Commentaire obligatoire..."
        />
        <div className="flex gap-2">
          <button
            onClick={onSubmitStatusChange}
            disabled={!statusMessage.trim()}
            className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex-1 sm:flex-none"
          >
            Confirmer
          </button>
          <button
            onClick={onCancelStatusChange}
            className="px-3 py-1 bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex-1 sm:flex-none"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeploymentStatusChange;