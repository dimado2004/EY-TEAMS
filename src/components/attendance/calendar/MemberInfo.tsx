import React from 'react';
import type { TeamMember } from '../../../types/team';

interface MemberInfoProps {
  member: TeamMember;
}

const MemberInfo: React.FC<MemberInfoProps> = ({ member }) => {
  return (
    <div className="flex items-center gap-3">
      <img
        src={member.avatar}
        alt={member.name}
        className="w-8 h-8 rounded-full"
      />
      <div>
        <div className="font-medium text-gray-900 dark:text-white">{member.name}</div>
        <div className="text-sm text-gray-500 dark:text-gray-400">{member.role}</div>
      </div>
    </div>
  );
};

export default MemberInfo;