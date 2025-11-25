export enum TaskPriority {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low'
}

export interface Task {
  id: string;
  title: string;
  priority: TaskPriority;
  completed: boolean;
}

export enum ScheduleType {
  WORK = 'Work',
  BREAK = 'Break',
  PERSONAL = 'Personal',
  ROUTINE = 'Routine'
}

export interface ScheduleBlock {
  startTime: string;
  endTime: string;
  activity: string;
  type: ScheduleType;
  description?: string;
}

export interface DayPlan {
  summary: string;
  schedule: ScheduleBlock[];
}

export interface UserPreferences {
  startTime: string;
  endTime: string;
  includeBreaks: boolean;
  focus: string; // e.g., "Coding", "Writing", "Meetings"
}