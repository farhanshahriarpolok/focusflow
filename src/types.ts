export type SessionType = 'focus' | 'shortBreak' | 'longBreak';

export type Session = {
  id: string;
  type: SessionType;
  duration: number; // in seconds
  completedAt: number; // epoch ms
};

export type TimerMode = SessionType;
