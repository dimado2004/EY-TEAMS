import { Timestamp } from 'firebase/firestore';

export interface WeeklySchedule {
  id: string;
  userId: string;
  weekStartDate: Timestamp;
  weekEndDate: Timestamp;
  schedule: {
    monday: WorkMode;
    tuesday: WorkMode;
    wednesday: WorkMode;
    thursday: WorkMode;
    friday: WorkMode;
  };
  updatedAt: Timestamp;
}

export type WorkMode = 'office' | 'remote' | 'off';

export interface Absence {
  id: string;
  userId: string;
  startDate: Timestamp;
  endDate: Timestamp;
  type: 'vacation' | 'sick' | 'personal' | 'other';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  halfDay?: boolean;
  period?: 'morning' | 'afternoon';
  approvedBy?: string;
  approvedAt?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  teamId: string;
  date: Timestamp;
  mode: WorkMode;
  checkinTime?: Timestamp;
  checkoutTime?: Timestamp;
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type AttendanceStatus = {
  type: 'office' | 'remote' | 'absent';
  date: string;
  note?: string;
};