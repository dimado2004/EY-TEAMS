import React from 'react';

interface LeaderboardEntry {
  userId: string;
  name: string;
  points: number;
  level: number;
  title: string;
  avatar: string;
}

interface LeaderboardProps {
  leaderboard: LeaderboardEntry[];
  currentUserId: string;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ leaderboard, currentUserId }) => {
  return (
    <div className="space-y-4">
      {leaderboard.map((user, index) => (
        <div 
          key={user.userId}
          className={`flex items-center justify-between p-4 ${
            index < 3 
              ? 'bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-900/30' 
              : 'bg-gray-50 dark:bg-gray-700/50'
          } rounded-lg relative overflow-hidden group`}
        >
          {/* Effet de brillance au survol */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

          <div className="flex items-center gap-4">
            <div className={`w-8 h-8 flex items-center justify-center rounded-full ${
              index === 0 ? 'bg-yellow-500 dark:bg-yellow-600' :
              index === 1 ? 'bg-gray-400 dark:bg-gray-500' :
              index === 2 ? 'bg-orange-500 dark:bg-orange-600' :
              'bg-gray-200 dark:bg-gray-600'
            } text-white font-bold relative z-10`}>
              {index + 1}
            </div>
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'}
              alt={user.name}
              className="w-10 h-10 rounded-full"
            />
            <div>
              <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {user.title} (Niveau {user.level})
              </div>
            </div>
          </div>
          <div className="text-right relative z-10">
            <div className="font-medium text-gray-900 dark:text-white">{user.points} XP</div>
            {user.userId === currentUserId && (
              <div className="text-xs text-blue-600 dark:text-blue-400">Vous</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Leaderboard;