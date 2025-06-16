import React from 'react';
import type { UserProfile } from '../../../types/auth';

interface UserInfoProps {
  user: UserProfile;
}

const UserInfo: React.FC<UserInfoProps> = ({ user }) => {
  return (
    <div className="flex items-center gap-2">
      <img
        src={user.avatar || 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png'}
        alt={user.displayName || user.email}
        className="w-8 h-8 rounded-full shrink-0"
      />
      <div className="min-w-0">
        <div className="font-medium text-gray-900 dark:text-white text-sm truncate">
          {user.displayName || user.email}
        </div>
        {user.role && (
          <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
            {user.role}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserInfo;