
export enum RepeatPattern {
  ONCE = 'Once',
  HOURLY = 'Hourly',
  DAILY = 'Daily',
  WEEKDAYS = 'Weekdays',
  CUSTOM = 'Custom Interval (Hours)',
}

export interface Reminder {
  id: string;
  title: string;
  time: string; // "HH:mm" format
  repeat: RepeatPattern;
  customIntervalHours?: number;
  isActive: boolean;
  createdAt: number;
  lastTriggeredAt?: number;
}
