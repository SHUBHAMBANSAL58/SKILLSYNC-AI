export type DailyGoalCategory =
  | 'Coding'
  | 'System Design'
  | 'Interview Prep'
  | 'Portfolio'
  | 'Resume';

export interface DailyGoal {
  id: string;
  dateKey: string; // YYYY-MM-DD
  hourSlot: string; // "06:00" .. "23:00"
  title: string;
  category: DailyGoalCategory;
  durationMinutes: number;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DailyGoalInput {
  hourSlot: string;
  title: string;
  category: DailyGoalCategory;
  durationMinutes: number;
}

export interface DailyGoalStats {
  total: number;
  completed: number;
  pending: number;
  totalMinutes: number;
  completedMinutes: number;
  percentComplete: number;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export const DAILY_GOALS_STORAGE_KEY = 'skillsync_daily_goals_v1';

export const DAILY_GOAL_CATEGORIES: DailyGoalCategory[] = [
  'Coding',
  'System Design',
  'Interview Prep',
  'Portfolio',
  'Resume',
];

export const HOUR_SLOTS: { value: string; label: string }[] = Array.from(
  { length: 18 },
  (_, idx) => {
    const hour24 = idx + 6; // 06:00 to 23:00
    const value = `${String(hour24).padStart(2, '0')}:00`;
    const period = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 || 12;
    return {
      value,
      label: `${String(hour12).padStart(2, '0')}:00 ${period}`,
    };
  }
);

export function getTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatHourSlotLabel(hourSlot: string): string {
  const match = HOUR_SLOTS.find((s) => s.value === hourSlot);
  if (match) return match.label;
  const [hStr, mStr] = (hourSlot || '09:00').split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hourSlot;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${(mStr || '00').padStart(2, '0')} ${period}`;
}

export function sortGoalsByHour(goals: DailyGoal[]): DailyGoal[] {
  return [...goals].sort((a, b) => {
    if (a.hourSlot !== b.hourSlot) {
      return a.hourSlot.localeCompare(b.hourSlot);
    }
    return a.createdAt.localeCompare(b.createdAt);
  });
}

export function validateDailyGoalInput(input: DailyGoalInput): {
  valid: boolean;
  error?: string;
} {
  const trimmed = (input.title || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a micro-learning objective.' };
  }
  if (trimmed.length > 140) {
    return { valid: false, error: 'Objective title must be 140 characters or fewer.' };
  }
  if (!/^\d{2}:\d{2}$/.test(input.hourSlot || '')) {
    return { valid: false, error: 'Please select a valid hourly slot.' };
  }
  if (!Number.isFinite(input.durationMinutes) || input.durationMinutes < 5 || input.durationMinutes > 180) {
    return { valid: false, error: 'Duration must be between 5 and 180 minutes.' };
  }
  return { valid: true };
}

export function createDailyGoal(
  input: DailyGoalInput,
  dateKey: string = getTodayDateKey(),
  nowIso: string = new Date().toISOString()
): DailyGoal {
  const clampedDuration = Math.min(180, Math.max(5, Math.round(input.durationMinutes || 30)));
  return {
    id: `dg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dateKey,
    hourSlot: input.hourSlot || '09:00',
    title: input.title.trim(),
    category: DAILY_GOAL_CATEGORIES.includes(input.category) ? input.category : 'Coding',
    durationMinutes: clampedDuration,
    completed: false,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function toggleDailyGoal(goals: DailyGoal[], id: string): DailyGoal[] {
  const now = new Date().toISOString();
  return goals.map((g) =>
    g.id === id ? { ...g, completed: !g.completed, updatedAt: now } : g
  );
}

export function updateDailyGoal(
  goals: DailyGoal[],
  id: string,
  patch: Partial<Pick<DailyGoal, 'title' | 'hourSlot' | 'category' | 'durationMinutes'>>
): DailyGoal[] {
  const now = new Date().toISOString();
  const updated = goals.map((g) => {
    if (g.id !== id) return g;
    return {
      ...g,
      title: patch.title !== undefined ? patch.title.trim() || g.title : g.title,
      hourSlot: patch.hourSlot !== undefined ? patch.hourSlot : g.hourSlot,
      category: patch.category !== undefined ? patch.category : g.category,
      durationMinutes:
        patch.durationMinutes !== undefined
          ? Math.min(180, Math.max(5, Math.round(patch.durationMinutes)))
          : g.durationMinutes,
      updatedAt: now,
    };
  });
  return sortGoalsByHour(updated);
}

export function deleteDailyGoal(goals: DailyGoal[], id: string): DailyGoal[] {
  return goals.filter((g) => g.id !== id);
}

export function clearCompletedGoals(goals: DailyGoal[]): DailyGoal[] {
  return goals.filter((g) => !g.completed);
}

export function calculateDailyGoalStats(goals: DailyGoal[]): DailyGoalStats {
  const total = goals.length;
  const completed = goals.filter((g) => g.completed).length;
  const pending = total - completed;
  const totalMinutes = goals.reduce((acc, g) => acc + (Number(g.durationMinutes) || 0), 0);
  const completedMinutes = goals
    .filter((g) => g.completed)
    .reduce((acc, g) => acc + (Number(g.durationMinutes) || 0), 0);
  const percentComplete = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    completed,
    pending,
    totalMinutes,
    completedMinutes,
    percentComplete,
  };
}

export function createDefaultDailyGoals(dateKey: string = getTodayDateKey()): DailyGoal[] {
  const now = new Date().toISOString();
  return sortGoalsByHour([
    {
      id: `dg-seed-1-${dateKey}`,
      dateKey,
      hourSlot: '09:00',
      title: 'Solve 1 Two-Pointer or Sliding Window DSA drill',
      category: 'Coding',
      durationMinutes: 45,
      completed: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `dg-seed-2-${dateKey}`,
      dateKey,
      hourSlot: '14:00',
      title: 'Review Idempotency Keys & Distributed Rate Limiting notes',
      category: 'System Design',
      durationMinutes: 30,
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `dg-seed-3-${dateKey}`,
      dateKey,
      hourSlot: '19:00',
      title: 'Complete 1 timed AI Interview Arena response drill',
      category: 'Interview Prep',
      durationMinutes: 30,
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
  ]);
}

function isValidDailyGoalRecord(item: unknown): item is DailyGoal {
  if (!item || typeof item !== 'object') return false;
  const g = item as Record<string, unknown>;
  return (
    typeof g.id === 'string' &&
    typeof g.dateKey === 'string' &&
    typeof g.hourSlot === 'string' &&
    typeof g.title === 'string' &&
    typeof g.category === 'string' &&
    typeof g.durationMinutes === 'number' &&
    typeof g.completed === 'boolean'
  );
}

export function loadDailyGoals(
  storage: StorageLike | null | undefined,
  dateKey: string = getTodayDateKey()
): DailyGoal[] {
  if (!storage) {
    return createDefaultDailyGoals(dateKey);
  }
  try {
    const raw = storage.getItem(DAILY_GOALS_STORAGE_KEY);
    if (raw === null) {
      return createDefaultDailyGoals(dateKey);
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createDefaultDailyGoals(dateKey);
    }
    // Support map keyed by dateKey so user explicitly retains empty [] if they cleared all goals today
    const dayList = (parsed as Record<string, unknown>)[dateKey];
    if (!Array.isArray(dayList)) {
      return createDefaultDailyGoals(dateKey);
    }
    return sortGoalsByHour(dayList.filter(isValidDailyGoalRecord));
  } catch {
    return createDefaultDailyGoals(dateKey);
  }
}

export function saveDailyGoals(
  storage: StorageLike | null | undefined,
  goals: DailyGoal[],
  dateKey: string = getTodayDateKey()
): boolean {
  if (!storage) return false;
  try {
    let existingMap: Record<string, DailyGoal[]> = {};
    try {
      const raw = storage.getItem(DAILY_GOALS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          existingMap = parsed;
        }
      }
    } catch {
      existingMap = {};
    }

    // Keep last 7 date entries to avoid unbounded localStorage growth
    existingMap[dateKey] = sortGoalsByHour(goals);
    const sortedDates = Object.keys(existingMap).sort().slice(-7);
    const pruned: Record<string, DailyGoal[]> = {};
    for (const key of sortedDates) {
      pruned[key] = existingMap[key];
    }

    storage.setItem(DAILY_GOALS_STORAGE_KEY, JSON.stringify(pruned));
    return true;
  } catch {
    return false;
  }
}
