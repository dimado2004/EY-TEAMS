import React from 'react';
import type { TeamMember } from '../../../types/team';
import type { AttendanceStatus } from '../../../types/attendance';
import { Building2, Home, AlertTriangle } from 'lucide-react';

interface MemberRowProps {
  member: TeamMember;
  weekStatuses: (AttendanceStatus | null)[];
  onStatusClick: (memberId: string, dayIndex: number) => void;
}

const MemberRow: React.FC<MemberRowProps> = ({ member, weekStatuses, onStatusClick }) => {
  const getStatusIcon = (status: AttendanceStatus | null) => {
    if (!status) return null;
    switch (status.type) {
      case 'office':
        return <Building2 className="w-4 sm:w-5 h-4 sm:h-5 text-green-500" />;
      case 'remote':
        return <Home className="w-4 sm:w-5 h-4 sm:h-5 text-blue-500" />;
      case 'absent':
        return <AlertTriangle className="w-4 sm:w-5 h-4 sm:h-5 text-amber-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex">
      <div className="w-48 sm:w-56 p-2 sm:p-3 border-r border-gray-200 dark:border-gray-700 bg-white/5 sticky left-0">
        <div className="flex items-center gap-2">
          <img
            src={member.avatar || 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png'}
            alt={member.name}
            className="w-8 h-8 rounded-full shrink-0"
          />
          <div className="min-w-0">
            <div className="font-medium text-sm truncate">{member.name}</div>
            {member.role && (
              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{member.role}</div>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-1">
        {weekStatuses.map((status, index) => (
          <button
            key={index}
            onClick={() => onStatusClick(member.id, index)}
            className={`flex-1 h-full min-h-[4rem] flex items-center justify-center p-2 sm:p-3 border-r border-gray-200 dark:border-gray-700 hover:bg-white/5 transition-colors`}
          >
            {getStatusIcon(status)}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MemberRow; 