import React from 'react';

interface DeploymentRollbackPlanProps {
  rollbackPlan?: string;
}

const DeploymentRollbackPlan: React.FC<DeploymentRollbackPlanProps> = ({ rollbackPlan }) => {
  if (!rollbackPlan) return null;

  return (
    <div className="p-4 md:p-6 border-t border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
        Plan de rollback
      </h3>
      <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-lg">
        <p className="text-sm text-gray-800 dark:text-gray-300">{rollbackPlan}</p>
      </div>
    </div>
  );
};

export default DeploymentRollbackPlan;