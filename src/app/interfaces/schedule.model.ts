import { Comment } from './shared.model';

export type ScheduleItemStatus = 'completed' | 'paused' | 'error' | 'scheduled' | 'declined' | 'continued';

export interface ScheduleItem {
  name: string;
  timeFrom: string;
  timeTo?: string;
  status?: ScheduleItemStatus;
  color?: 'black' | 'red' | 'green' | 'yellow' | 'orange' | 'blue' | 'white';
}

export interface Schedule {
  title: string;
  items: ScheduleItem[];
  description?: Comment[];
}