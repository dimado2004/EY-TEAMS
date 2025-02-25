import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorStateProps {
  error: Error;
  onRetry?: () => void;
}

const ErrorState: React.FC<ErrorStateProps> = ({ error, onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-red-50 dark:bg-red-900/20 rounded-lg">
      <AlertTriangle className="w-12 h-12 text-red-600 dark:text-red-400" />
      <h3 className="mt-4 text-lg font-semibold text-red-900 dark:text-red-100">Une erreur est survenue</h3>
      <p className="mt-2 text-red-600 dark:text-red-300">{error.message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors"
        >
          Réessayer
        </button>
      )}
    </div>
  );
};

export default ErrorState;