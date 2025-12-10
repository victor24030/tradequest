export interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
  timestamp: number;
}

export interface Lesson {
  id: number;
  title: string;
  description: string;
  concept: string;
  completed: boolean;
  exercises: Exercise[];
}

export interface Exercise {
  id: number;
  question: string;
  correctAnswer: 'buy' | 'sell';
  explanation: string;
}

export interface UserProgress {
  schmekels: number;
  xp: number;
  level: number;
  currentLesson: number;
  completedLessons: number[];
  winRate: number;
  totalTrades: number;
}
