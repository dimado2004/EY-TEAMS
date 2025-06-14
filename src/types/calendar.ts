export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  type: 'meeting' | 'deadline' | 'event';
  teamId?: string;
  attendees?: string[];
  location?: string;
  color?: string;
  status?: 'pending' | 'completed';
}