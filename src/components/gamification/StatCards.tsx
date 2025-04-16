import React from 'react';
import { Trophy, Calendar, Brain, Award } from 'lucide-react';
import type { UserProfile } from '../../types/auth';

interface StatCardsProps {
  userProfile: UserProfile;
}

const StatCards: React.FC<StatCardsProps> = ({ userProfile }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
      <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-2">
          <Trophy className="w-5 h-5" />
          <span>Niveau</span>
        </div>
        <div className="text-2xl font-bold">{userProfile.level || 1}</div>
      </div>

      <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-2">
          <Award className="w-5 h-5" />
          <span>Badges Gagnés</span>
        </div>
        <div className="text-2xl font-bold">{userProfile.badges?.length || 0}</div>
      </div>
      
      <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-2">
          <Calendar className="w-5 h-5" />
          <span>Série actuelle</span>
        </div>
        <div className="text-2xl font-bold">
          {userProfile.streak?.current || 0} jours 🔥
        </div>
      </div>

      <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-5 h-5" />
          <span>Points XP</span>
        </div>
        <div className="text-2xl font-bold">
          {userProfile.points || 0}
        </div>
      </div>
    </div>
  );
};

export default StatCards;