import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { TrendingUp, Activity, BarChart3, Clock } from 'lucide-react';
import { UserProfile } from '../../types/career';
import {
  generate30DaySkillProgress,
  computeSkillGrowthSummary,
  SkillProgressPoint,
} from '../../utils/skillProgress';

interface SkillProgressChartProps {
  user: UserProfile;
  onNavigate?: (tabId: string) => void;
}

const SKILL_PALETTE = ['#22d3ee', '#818cf8', '#34d399', '#f59e0b', '#f472b6'];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    dataKey?: string;
  }>;
  label?: string;
  mode: 'trajectory' | 'velocity';
}

const CustomChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label, mode }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl bg-[#080B18]/95 border border-indigo-500/30 px-3.5 py-2.5 shadow-xl text-xs space-y-1.5 backdrop-blur-md">
      <div className="font-mono font-bold text-slate-200 border-b border-slate-800 pb-1">
        {label}
      </div>
      {payload.map((entry) => (
        <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span
              className="w-2 h-2 rounded-full inline-block shrink-0"
              style={{ backgroundColor: entry.color || '#22d3ee' }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-bold text-white tabular-nums">
            {entry.value}
            {mode === 'velocity' ? 'm' : '%'}
          </span>
        </div>
      ))}
    </div>
  );
};

export const SkillProgressChart: React.FC<SkillProgressChartProps> = ({ user, onNavigate }) => {
  const [chartMode, setChartMode] = useState<'trajectory' | 'velocity'>('trajectory');
  const [selectedSkill, setSelectedSkill] = useState<string>('ALL');

  const verifiedSkillNames = useMemo(
    () => Object.keys(user.verifiedSkills || {}).slice(0, 4),
    [user.verifiedSkills]
  );

  const series: SkillProgressPoint[] = useMemo(
    () => generate30DaySkillProgress(user, 30),
    [user]
  );

  const summary = useMemo(() => computeSkillGrowthSummary(series), [series]);

  // Flatten skill scores cleanly for Recharts dataKey access
  const chartData = useMemo(
    () =>
      series.map((pt) => ({
        dateLabel: pt.dateLabel,
        readinessScore: pt.readinessScore,
        verifiedAverage: pt.verifiedAverage,
        practiceMinutes: pt.practiceMinutes,
        ...pt.skills,
      })),
    [series]
  );

  const activeSkillKeys =
    selectedSkill === 'ALL'
      ? verifiedSkillNames
      : verifiedSkillNames.includes(selectedSkill)
      ? [selectedSkill]
      : verifiedSkillNames;

  return (
    <section
      aria-label="30-Day Skill Development Progress"
      data-testid="skill-progress-30d"
      className="p-6 rounded-2xl bg-[#0c1224] border border-indigo-500/20 shadow-xl space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <span>30-Day Telemetry</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400 font-semibold tabular-nums">
              +{summary.readinessGain} pts readiness gain
            </span>
          </div>
          <h3 className="text-lg font-bold text-white tracking-tight">
            Skill Development Growth (Last 30 Days)
          </h3>
        </div>

        {/* Mode & Skill Focus Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setChartMode('trajectory')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                chartMode === 'trajectory'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Score Growth
            </button>
            <button
              type="button"
              onClick={() => setChartMode('velocity')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                chartMode === 'velocity'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Daily Practice
            </button>
          </div>

          {chartMode === 'trajectory' && verifiedSkillNames.length > 0 && (
            <select
              aria-label="Filter 30-day skill growth chart"
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="ALL">All Verified Skills</option>
              {verifiedSkillNames.map((name) => (
                <option key={name} value={name}>
                  {name} Track
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80">
          <div className="text-[11px] text-slate-400">30-Day Readiness Delta</div>
          <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-xl font-bold text-emerald-400">+{summary.readinessGain}%</span>
            <span className="text-[11px] text-slate-400">
              {summary.startReadiness} → {summary.currentReadiness}
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80">
          <div className="text-[11px] text-slate-400">Top Momentum Pillar</div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="text-sm font-bold text-white truncate">
              {summary.topGrowingSkill?.name || 'System Design'}
            </span>
            <span className="text-xs font-mono font-bold text-cyan-300 tabular-nums shrink-0">
              +{summary.topGrowingSkill?.gain ?? 0} pts
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80">
          <div className="text-[11px] text-slate-400">30-Day Deep Practice</div>
          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
            <Clock className="w-3.5 h-3.5 text-indigo-400 self-center" />
            <span className="text-xl font-bold text-white">{summary.totalPracticeHours}h</span>
            <span className="text-[11px] text-slate-400">logged</span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80 flex flex-col justify-between">
          <div className="text-[11px] text-slate-400">Verified Consistency</div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-xl font-bold font-mono text-amber-300 tabular-nums">
              {summary.activeDays} / 30d
            </span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('skill-verification')}
                className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer whitespace-nowrap"
              >
                Boost →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Responsive Recharts Canvas */}
      <div className="w-full h-[280px] min-w-0">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'trajectory' ? (
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="readinessFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cyanFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                  interval={4}
                />
                <YAxis
                  domain={[50, 100]}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomChartTooltip mode="trajectory" />} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Area
                  type="monotone"
                  dataKey="readinessScore"
                  name="Overall Readiness"
                  stroke="#818cf8"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#readinessFill)"
                  activeDot={{ r: 5 }}
                />
                {activeSkillKeys.map((skillName, idx) => (
                  <Area
                    key={skillName}
                    type="monotone"
                    dataKey={skillName}
                    name={skillName}
                    stroke={SKILL_PALETTE[idx % SKILL_PALETTE.length]}
                    strokeWidth={2}
                    fillOpacity={selectedSkill === 'ALL' ? 0 : 1}
                    fill={selectedSkill === 'ALL' ? 'none' : 'url(#cyanFill)'}
                  />
                ))}
              </AreaChart>
            ) : (
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                  interval={4}
                />
                <YAxis
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomChartTooltip mode="velocity" />} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar
                  dataKey="practiceMinutes"
                  name="Focus Practice (mins)"
                  fill="#22d3ee"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            No telemetry recorded yet. Complete a skill drill to begin tracking.
          </div>
        )}
      </div>
    </section>
  );
};
