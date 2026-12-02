import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDailyGoalStats,
  clearCompletedGoals,
  createDailyGoal,
  deleteDailyGoal,
  formatHourSlotLabel,
  getTodayDateKey,
  loadDailyGoals,
  saveDailyGoals,
  sortGoalsByHour,
  toggleDailyGoal,
  updateDailyGoal,
  validateDailyGoalInput,
  DAILY_GOALS_STORAGE_KEY,
  type StorageLike,
} from './dailyGoals';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const store: Record<string, string> = { ...initial };
  return {
    getItem: (key) => (Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null),
    setItem: (key, value) => {
      store[key] = value;
    },
  };
}

describe('Daily Goal Tracker Utilities', () => {
  it('validates goal title, hour slot, and duration boundaries', () => {
    assert.equal(
      validateDailyGoalInput({
        hourSlot: '09:00',
        title: '   ',
        category: 'Coding',
        durationMinutes: 30,
      }).valid,
      false
    );

    assert.equal(
      validateDailyGoalInput({
        hourSlot: 'bad',
        title: 'Practice Graphs',
        category: 'Coding',
        durationMinutes: 30,
      }).valid,
      false
    );

    assert.equal(
      validateDailyGoalInput({
        hourSlot: '10:00',
        title: 'Practice Graphs',
        category: 'Coding',
        durationMinutes: 240,
      }).valid,
      false
    );

    assert.equal(
      validateDailyGoalInput({
        hourSlot: '10:00',
        title: 'Practice Graphs',
        category: 'Coding',
        durationMinutes: 45,
      }).valid,
      true
    );
  });

  it('creates, toggles, edits, deletes, and sorts hourly goals deterministically', () => {
    const dateKey = '2026-11-17';
    const g1 = createDailyGoal(
      { hourSlot: '15:00', title: 'Mock Interview', category: 'Interview Prep', durationMinutes: 45 },
      dateKey,
      '2026-11-17T08:00:00.000Z'
    );
    const g2 = createDailyGoal(
      { hourSlot: '08:00', title: 'DSA Warmup', category: 'Coding', durationMinutes: 30 },
      dateKey,
      '2026-11-17T08:01:00.000Z'
    );

    const sorted = sortGoalsByHour([g1, g2]);
    assert.equal(sorted[0].id, g2.id);
    assert.equal(sorted[1].id, g1.id);

    const toggled = toggleDailyGoal(sorted, g2.id);
    assert.equal(toggled[0].completed, true);
    assert.equal(toggled[1].completed, false);

    const stats = calculateDailyGoalStats(toggled);
    assert.equal(stats.total, 2);
    assert.equal(stats.completed, 1);
    assert.equal(stats.pending, 1);
    assert.equal(stats.totalMinutes, 75);
    assert.equal(stats.completedMinutes, 30);
    assert.equal(stats.percentComplete, 50);

    const edited = updateDailyGoal(toggled, g1.id, { title: 'System Design Mock', hourSlot: '07:00' });
    assert.equal(edited[0].id, g1.id);
    assert.equal(edited[0].title, 'System Design Mock');

    const cleared = clearCompletedGoals(edited);
    assert.equal(cleared.length, 1);
    assert.equal(cleared[0].id, g1.id);

    const removed = deleteDailyGoal(cleared, g1.id);
    assert.equal(removed.length, 0);
  });

  it('persists and loads daily goals per date key and recovers from corrupted JSON', () => {
    const dateKey = getTodayDateKey(new Date(2026, 10, 17));
    assert.equal(dateKey, '2026-11-17');

    // Corrupted JSON falls back cleanly to default seeded goals
    const corruptedStorage = createMemoryStorage({
      [DAILY_GOALS_STORAGE_KEY]: '{invalid-json',
    });
    const fallbackGoals = loadDailyGoals(corruptedStorage, dateKey);
    assert.ok(fallbackGoals.length > 0);

    // Save custom empty list (e.g. user cleared all objectives) and verify it persists as []
    const storage = createMemoryStorage();
    const customGoal = createDailyGoal(
      { hourSlot: '11:00', title: 'Write unit tests', category: 'Coding', durationMinutes: 30 },
      dateKey
    );
    assert.equal(saveDailyGoals(storage, [customGoal], dateKey), true);
    const reloaded = loadDailyGoals(storage, dateKey);
    assert.equal(reloaded.length, 1);
    assert.equal(reloaded[0].title, 'Write unit tests');

    // Clearing all goals persists empty state rather than re-seeding defaults
    assert.equal(saveDailyGoals(storage, [], dateKey), true);
    assert.deepEqual(loadDailyGoals(storage, dateKey), []);
  });

  it('formats 24h slots to readable AM/PM labels', () => {
    assert.equal(formatHourSlotLabel('09:00'), '09:00 AM');
    assert.equal(formatHourSlotLabel('12:00'), '12:00 PM');
    assert.equal(formatHourSlotLabel('18:00'), '06:00 PM');
  });
});
