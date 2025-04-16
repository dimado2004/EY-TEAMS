import React from 'react';
import { Trophy, Star, Award, X, Users } from 'lucide-react';
import type { Task } from '../../types/task';

interface DistributeXPModalProps {
  task: Task;
  xpDistribution: {
    userId: string;
    userName: string;
    xpAwarded: number;
  }[];
  onClose: () => void;
}

const DistributeXPModal: React.FC<DistributeXPModalProps> = ({
  task,
  xpDistribution,
  onClose
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md overflow-hidden">
        {/* Header with animation */}
        <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-700 dark:to-purple-700 p-6 text-white">
          {/* Confetti effect */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute bg-white/30 rounded-full animate-float"
                style={{
                  width: `${Math.random() * 10 + 5}px`,
                  height: `${Math.random() * 10 + 5}px`,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  animationDuration: `${Math.random() * 3 + 2}s`,
                  animationDelay: `-${Math.random() * 2}s`
                }}
              />
            ))}
          </div>
          
          {/* Content */}
          <div className="relative z-10">
            <button
              onClick={onClose}
              className="absolute right-0 top-0 p-2 text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center">
                <Trophy className="h-8 w-8 text-yellow-300" />
              </div>
            </div>
            
            <h2 className="text-xl font-bold text-center mb-1">Tâche terminée !</h2>
            <p className="text-center text-white/80">{task.title}</p>
            
            <div className="text-center mt-3 bg-white/10 rounded-lg p-2">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Users className="h-4 w-4" />
                <span className="text-sm">Récompense partagée</span>
              </div>
              <div className="text-2xl font-bold">{task.xpReward} XP</div>
            </div>
          </div>
        </div>
        
        {/* XP distribution details */}
        <div className="p-6">
          <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-500 dark:text-purple-400" />
            Points distribués
          </h3>
          
          <div className="space-y-3 mt-4">
            {xpDistribution.map((distribution, index) => (
              <div 
                key={distribution.userId} 
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-500 dark:from-blue-600 dark:to-purple-600 rounded-full flex items-center justify-center text-white">
                    {distribution.userName.charAt(0)}
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {distribution.userName}
                  </span>
                </div>
                <div className="flex items-center gap-1 font-medium text-yellow-600 dark:text-yellow-400">
                  <Star className="h-4 w-4" />
                  +{distribution.xpAwarded} XP
                </div>
              </div>
            ))}
          </div>
          
          {/* Footer */}
          <div className="mt-6">
            <button 
              onClick={onClose}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-700 dark:to-purple-700 text-white py-2 px-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DistributeXPModal;