// Daily streak management with cookies/localStorage

const STREAK_KEY = 'tradequest_streak';
const LAST_VISIT_KEY = 'tradequest_last_visit';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastVisitDate: string;
  totalDaysPlayed: number;
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function getYesterday(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
}

export function getStreakData(): StreakData {
  const stored = localStorage.getItem(STREAK_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastVisitDate: '',
    totalDaysPlayed: 0,
  };
}

export function updateStreak(): { streakData: StreakData; isNewDay: boolean; streakBroken: boolean } {
  const today = getToday();
  const yesterday = getYesterday();
  const data = getStreakData();
  
  let isNewDay = false;
  let streakBroken = false;
  
  if (data.lastVisitDate === today) {
    // Already visited today
    return { streakData: data, isNewDay: false, streakBroken: false };
  }
  
  isNewDay = true;
  
  if (data.lastVisitDate === yesterday) {
    // Streak continues!
    data.currentStreak += 1;
  } else if (data.lastVisitDate === '') {
    // First visit ever
    data.currentStreak = 1;
  } else {
    // Streak broken
    streakBroken = data.currentStreak > 0;
    data.currentStreak = 1;
  }
  
  data.lastVisitDate = today;
  data.totalDaysPlayed += 1;
  data.longestStreak = Math.max(data.longestStreak, data.currentStreak);
  
  localStorage.setItem(STREAK_KEY, JSON.stringify(data));
  
  return { streakData: data, isNewDay, streakBroken };
}

export function saveProgress(progress: any): void {
  localStorage.setItem('tradequest_progress', JSON.stringify(progress));
}

export function loadProgress(): any | null {
  const stored = localStorage.getItem('tradequest_progress');
  if (stored) {
    return JSON.parse(stored);
  }
  return null;
}

export function saveLessons(lessons: any[]): void {
  localStorage.setItem('tradequest_lessons', JSON.stringify(lessons));
}

export function loadLessons(): any[] | null {
  const stored = localStorage.getItem('tradequest_lessons');
  if (stored) {
    return JSON.parse(stored);
  }
  return null;
}
