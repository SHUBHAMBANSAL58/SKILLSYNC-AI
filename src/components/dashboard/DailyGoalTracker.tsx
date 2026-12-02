import React, { useEffect, useMemo, useState } from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Trash2,
  Pencil,
  Check,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  DailyGoal,
  DailyGoalCategory,
  DAILY_GOAL_CATEGORIES,
  HOUR_SLOTS,
  getTodayDateKey,
  formatHourSlotLabel,
  validateDailyGoalInput,
  createDailyGoal,
  toggleDailyGoal,
  updateDailyGoal,
  deleteDailyGoal,
  clearCompletedGoals,
  calculateDailyGoalStats,
  loadDailyGoals,
  saveDailyGoals,
} from '../../utils/dailyGoals';

type FilterTab = 'all' | 'pending' | 'completed';

const CATEGORY_BADGE_STYLES: Record<DailyGoalCategory, string> = {
  Coding: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
  'System Design': 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
  'Interview Prep': 'bg-purple-500/10 text-purple-300 border-purple-500/30',
  Portfolio: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  Resume: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
};

export const DailyGoalTracker: React.FC = () => {
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const storage = typeof window !== 'undefined' ? window.localStorage : null;

  const [goals, setGoals] = useState<DailyGoal[]>(() => loadDailyGoals(storage, todayKey));
  const [filterTab, setFilterTab] = useState<FilterTab>('all');

  // Add-goal form state
  const [hourSlot, setHourSlot] = useState<string>('16:00');
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<DailyGoalCategory>('Coding');
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [formError, setFormError] = useState<string | null>(null);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editHourSlot, setEditHourSlot] = useState<string>('09:00');

  // Persist to localStorage whenever goals change
  useEffect(() => {
    saveDailyGoals(storage, goals, todayKey);
  }, [goals, storage, todayKey]);

  const stats = useMemo(() => calculateDailyGoalStats(goals), [goals]);

  const visibleGoals = useMemo(() => {
    if (filterTab === 'pending') return goals.filter((g) => !g.completed);
    if (filterTab === 'completed') return goals.filter((g) => g.completed);
    return goals;
  }, [goals, filterTab]);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateDailyGoalInput({
      hourSlot,
      title,
      category,
      durationMinutes,
    });
    if (!validation.valid) {
      setFormError(validation.error || 'Invalid objective input.');
      return;
    }
    const created = createDailyGoal({ hourSlot, title, category, durationMinutes }, todayKey);
    setGoals((prev) =>
      [...prev, created].sort((a, b) =>
        a.hourSlot !== b.hourSlot
          ? a.hourSlot.localeCompare(b.hourSlot)
          : a.createdAt.localeCompare(b.createdAt)
      )
    );
    setTitle('');
    setFormError(null);
  };

  const handleStartEdit = (goal: DailyGoal) => {
    setEditingId(goal.id);
    setEditTitle(goal.title);
    setEditHourSlot(goal.hourSlot);
  };

  const handleSaveEdit = (id: string) => {
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    setGoals((prev) =>
      updateDailyGoal(prev, id, {
        title: trimmed,
        hourSlot: editHourSlot,
      })
    );
    setEditingId(null);
  };

  return (
    <section
      id="daily-goal-tracker"
      aria-label="Daily Goal Tracker"
      className="p-6 rounded-2xl bg-[#0c1224] border border-indigo-500/20 shadow-xl space-y-5"
    >
      {/* Header & Progress Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">Daily Micro-Learning Goal Tracker</h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-300">
              {todayKey}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Schedule hourly micro-learning objectives for today and track execution velocity. Saved locally in your browser.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right tabular-nums">
            <div className="text-[11px] text-slate-400">Today&apos;s Completion</div>
            <div className="text-base font-bold text-white">
              <span className="text-cyan-300">{stats.completed}</span>
              <span className="text-slate-500"> / {stats.total}</span>
              <span className="text-xs text-emerald-400 font-mono ml-2">({stats.percentComplete}%)</span>
            </div>
          </div>

          <div className="h-9 w-px bg-slate-800" />

          <div className="text-right tabular-nums">
            <div className="text-[11px] text-slate-400">Focus Time</div>
            <div className="text-sm font-bold text-indigo-300 font-mono">
              {stats.completedMinutes} / {stats.totalMinutes}m
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800/80">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-300"
          style={{ width: `${stats.percentComplete}%` }}
        />
      </div>

      {/* Add Hourly Micro-Learning Objective Form */}
      <form
        onSubmit={handleAddGoal}
        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800"
      >
        <div className="sm:col-span-2">
          <label htmlFor="daily-goal-hour" className="sr-only">
            Hour slot
          </label>
          <select
            id="daily-goal-hour"
            value={hourSlot}
            onChange={(e) => setHourSlot(e.target.value)}
            className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            {HOUR_SLOTS.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-5">
          <label htmlFor="daily-goal-title" className="sr-only">
            Micro-learning objective
          </label>
          <input
            id="daily-goal-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (formError) setFormError(null);
            }}
            maxLength={140}
            placeholder="Add hourly objective (e.g. Implement Token Bucket rate limiter)..."
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="daily-goal-category" className="sr-only">
            Category
          </label>
          <select
            id="daily-goal-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as DailyGoalCategory)}
            className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            {DAILY_GOAL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-1">
          <label htmlFor="daily-goal-duration" className="sr-only">
            Duration in minutes
          </label>
          <select
            id="daily-goal-duration"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            className="w-full px-2 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            {[15, 25, 30, 45, 60, 90].map((m) => (
              <option key={m} value={m}>
                {m}m
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full h-full px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Goal
          </button>
        </div>

        {formError && (
          <div className="sm:col-span-12 text-xs text-rose-400 px-1" role="alert">
            {formError}
          </div>
        )}
      </form>

      {/* Filter Bar & Clear Completed */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
          {([
            { id: 'all', label: `All (${stats.total})` },
            { id: 'pending', label: `Pending (${stats.pending})` },
            { id: 'completed', label: `Done (${stats.completed})` },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterTab === tab.id
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {stats.completed > 0 && (
          <button
            type="button"
            onClick={() => setGoals((prev) => clearCompletedGoals(prev))}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-400 hover:text-rose-300 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Clear Completed
          </button>
        )}
      </div>

      {/* Hourly Objectives List */}
      {visibleGoals.length === 0 ? (
        <div className="p-6 rounded-xl bg-slate-900/40 border border-dashed border-slate-800 text-center space-y-1">
          <p className="text-xs font-semibold text-slate-300">
            {goals.length === 0
              ? 'No hourly objectives scheduled for today yet.'
              : 'No objectives match the selected filter.'}
          </p>
          <p className="text-[11px] text-slate-500">
            Add a focused 15–60 minute learning block above to lock in today&apos;s sprint.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleGoals.map((goal) => {
            const isEditing = editingId === goal.id;
            return (
              <div
                key={goal.id}
                data-testid="daily-goal-item"
                className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  goal.completed
                    ? 'bg-emerald-950/15 border-emerald-500/25'
                    : 'bg-slate-900/70 border-slate-800 hover:border-indigo-500/35'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => setGoals((prev) => toggleDailyGoal(prev, goal.id))}
                    aria-label={
                      goal.completed
                        ? `Mark "${goal.title}" incomplete`
                        : `Mark "${goal.title}" complete`
                    }
                    className="mt-0.5 sm:mt-0 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer shrink-0"
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-500 hover:text-cyan-400" />
                    )}
                  </button>

                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2 flex-1">
                      <select
                        value={editHourSlot}
                        onChange={(e) => setEditHourSlot(e.target.value)}
                        aria-label="Edit hour slot"
                        className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-cyan-300 focus:outline-none"
                      >
                        {HOUR_SLOTS.map((slot) => (
                          <option key={slot.value} value={slot.value}>
                            {slot.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveEdit(goal.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        aria-label="Edit objective title"
                        className="flex-1 min-w-[180px] px-2.5 py-1 rounded-lg bg-slate-950 border border-indigo-500/50 text-xs text-white focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300 tabular-nums shrink-0">
                        <Clock className="w-3 h-3 text-indigo-400" />
                        {formatHourSlotLabel(goal.hourSlot)}
                      </span>

                      <span
                        className={`text-xs font-semibold truncate ${
                          goal.completed ? 'line-through text-slate-400' : 'text-slate-100'
                        }`}
                      >
                        {goal.title}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                      CATEGORY_BADGE_STYLES[goal.category]
                    }`}
                  >
                    {goal.category}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {goal.durationMinutes}m
                  </span>

                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(goal.id)}
                        aria-label={`Save "${goal.title}"`}
                        className="p-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel edit"
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(goal)}
                        aria-label={`Edit "${goal.title}"`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-300 hover:bg-slate-800/80 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setGoals((prev) => deleteDailyGoal(prev, goal.id))}
                        aria-label={`Delete "${goal.title}"`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800/80 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
