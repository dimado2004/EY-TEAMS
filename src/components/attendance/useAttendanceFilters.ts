import { useState } from 'react';
import type { UserProfile } from '../../types/auth';

interface AttendanceFilters {
  department: string;
  workMode: 'all' | 'office' | 'remote' | 'off';
  status: 'all' | 'present' | 'absent';
  search: string;
  role: string;
  team: string;
  dateRange: {
    start: string;
    end: string;
  };
}

export const useAttendanceFilters = (users: UserProfile[]) => {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<AttendanceFilters>({
    department: 'all',
    workMode: 'all',
    status: 'all',
    search: '',
    role: 'all',
    team: 'all',
    dateRange: {
      start: '',
      end: ''
    }
  });

  const filteredUsers = users.filter(user => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        user.displayName?.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.role.toLowerCase().includes(searchLower)
      );
    }
    if (filters.role !== 'all' && user.role !== filters.role) return false;
    return true;
  });

  const resetFilters = () => {
    setFilters({
      department: 'all',
      workMode: 'all',
      status: 'all',
      search: '',
      role: 'all',
      team: 'all',
      dateRange: {
        start: '',
        end: ''
      }
    });
  };

  return {
    filters,
    showFilters,
    setFilters,
    setShowFilters,
    filteredUsers,
    resetFilters
  };
};