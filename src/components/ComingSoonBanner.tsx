import React from 'react';
import { Clock } from 'lucide-react';

const ComingSoonBanner: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 dark:from-blue-500/5 dark:to-purple-500/5 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
      <div className="flex items-center gap-3">
        <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <div>
          <h3 className="font-medium text-gray-900 dark:text-white">Module en développement</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">Cette fonctionnalité sera bientôt disponible. Nous travaillons activement pour vous offrir la meilleure expérience possible.</p>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonBanner;