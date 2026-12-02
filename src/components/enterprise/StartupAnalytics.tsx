import React, { useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  Users,
  Briefcase,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  Layers,
  Sparkles,
} from 'lucide-react';

export const StartupAnalytics: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'30d' | '90d' | '1y'>('30d');

  const analyticsByRange = {
    '30d': {
      kpis: [
        { label: 'Monthly Recurring Revenue (MRR)', value: '$148,500', change: '+18.4%', positive: true, subtext: 'ARR: $1.78M Run-rate' },
        { label: 'Active Candidates (MAU)', value: '42,850', change: '+24.1%', positive: true, subtext: '12,400 Daily Active Users' },
        { label: 'Customer Lifetime Value (LTV)', value: '$2,450', change: '+8.2%', positive: true, subtext: 'LTV / CAC Ratio: 13.6x' },
        { label: 'Customer Acquisition Cost (CAC)', value: '$180', change: '-12.5%', positive: true, subtext: 'Payback Period: 1.2 months' },
        { label: 'Net Revenue Retention (NRR)', value: '124%', change: '+4.0%', positive: true, subtext: 'Gross Churn: 0.8% / mo' },
        { label: 'Placement Liquidity Match Rate', value: '76.8%', change: '+9.3%', positive: true, subtext: 'Median Time to Hire: 14 Days' },
      ],
      cohorts: [
        { cohort: 'Aug 2026', m1: '100%', m2: '89%', m3: '84%', m4: '81%', m5: '79%' },
        { cohort: 'Sep 2026', m1: '100%', m2: '91%', m3: '86%', m4: '84%', m5: '-' },
        { cohort: 'Oct 2026', m1: '100%', m2: '94%', m3: '89%', m4: '-', m5: '-' },
        { cohort: 'Nov 2026', m1: '100%', m2: '96%', m3: '-', m4: '-', m5: '-' },
      ],
      liquidity: {
        postings: '1,480',
        dispatched: '8,920',
        fastTrack: '38.4%',
        acceptance: '88.5%',
      },
      valuationNote: 'SkillSync AI 4.0 trades at an estimated 28x ARR ($49.8M Implied Valuation) based on top-decile 124% net expansion and 13.6x LTV:CAC.',
    },
    '90d': {
      kpis: [
        { label: 'Quarterly Recurring Revenue (QRR)', value: '$421,200', change: '+31.6%', positive: true, subtext: 'Avg Monthly Expansion: +16.2%' },
        { label: 'Active Candidates (90-Day)', value: '96,400', change: '+38.4%', positive: true, subtext: '2.25x Quarter Growth Velocity' },
        { label: 'Customer Lifetime Value (LTV)', value: '$2,610', change: '+11.8%', positive: true, subtext: 'LTV / CAC Ratio: 14.9x' },
        { label: 'Customer Acquisition Cost (CAC)', value: '$175', change: '-15.0%', positive: true, subtext: 'Payback Period: 1.1 months' },
        { label: 'Net Revenue Retention (NRR)', value: '127%', change: '+6.1%', positive: true, subtext: 'Enterprise Upgrades: +34 seats' },
        { label: 'Placement Liquidity Match Rate', value: '79.4%', change: '+12.1%', positive: true, subtext: 'Median Time to Hire: 12 Days' },
      ],
      cohorts: [
        { cohort: 'Q1 2026', m1: '100%', m2: '87%', m3: '81%', m4: '78%', m5: '76%' },
        { cohort: 'Q2 2026', m1: '100%', m2: '90%', m3: '85%', m4: '82%', m5: '80%' },
        { cohort: 'Q3 2026', m1: '100%', m2: '93%', m3: '88%', m4: '86%', m5: '-' },
        { cohort: 'Q4 2026', m1: '100%', m2: '96%', m3: '-', m4: '-', m5: '-' },
      ],
      liquidity: {
        postings: '4,290',
        dispatched: '26,150',
        fastTrack: '41.2%',
        acceptance: '90.1%',
      },
      valuationNote: '90-day cohort retention climbed to 86% at M+3, accelerating enterprise recruiter seat expansion by 31.6% QoQ.',
    },
    '1y': {
      kpis: [
        { label: 'Annual Recurring Revenue (ARR)', value: '$1,782,000', change: '+142%', positive: true, subtext: 'Projected FY27 ARR: $3.9M' },
        { label: 'Cumulative Verified Engineers', value: '312,000', change: '+186%', positive: true, subtext: '78 Partner Universities & Labs' },
        { label: 'Customer Lifetime Value (LTV)', value: '$2,890', change: '+22.4%', positive: true, subtext: 'LTV / CAC Ratio: 17.2x' },
        { label: 'Blended Acquisition Cost (CAC)', value: '$168', change: '-24.0%', positive: true, subtext: 'Organic Virality Coefficient: 1.4x' },
        { label: 'Annual Net Retention (NRR)', value: '132%', change: '+9.5%', positive: true, subtext: 'Annual Logo Churn: < 3.5%' },
        { label: 'Full-Year Placement Rate', value: '82.1%', change: '+17.8%', positive: true, subtext: '18,400+ Offers Accepted' },
      ],
      cohorts: [
        { cohort: 'FY25 H1', m1: '100%', m2: '84%', m3: '77%', m4: '74%', m5: '72%' },
        { cohort: 'FY25 H2', m1: '100%', m2: '88%', m3: '82%', m4: '79%', m5: '78%' },
        { cohort: 'FY26 H1', m1: '100%', m2: '92%', m3: '87%', m4: '84%', m5: '83%' },
        { cohort: 'FY26 H2', m1: '100%', m2: '95%', m3: '90%', m4: '-', m5: '-' },
      ],
      liquidity: {
        postings: '16,840',
        dispatched: '104,200',
        fastTrack: '43.6%',
        acceptance: '91.8%',
      },
      valuationNote: 'Full-year net revenue retention of 132% and 17.2x LTV:CAC position SkillSync AI 4.0 in the top 5% of SaaS talent infrastructure.',
    },
  }[timeRange];

  const saasKpis = analyticsByRange.kpis;
  const cohortData = analyticsByRange.cohorts;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900/60 to-slate-900/80 border border-indigo-500/20 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Unicorn SaaS Business Intelligence Hub
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                SERIES-A READY METRICS
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Real-time subscription revenue analytics, candidate-employer marketplace liquidity, and retention cohort performance.
            </p>
          </div>
        </div>

        {/* Timeframe switch */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          {(['30d', '90d', '1y'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setTimeRange(r)}
              className={`px-3 py-1.5 rounded-lg font-mono font-semibold transition-all cursor-pointer ${
                timeRange === r
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {saasKpis.map((kpi, i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/30 transition-all backdrop-blur-md"
          >
            <span className="text-xs font-mono text-slate-400 block mb-1">{kpi.label}</span>
            <div className="flex items-baseline justify-between">
              <h3 className="text-2xl font-extrabold font-mono tabular-nums text-white">{kpi.value}</h3>
              <span
                className={`text-xs font-mono font-bold tabular-nums flex items-center gap-0.5 px-2 py-0.5 rounded ${
                  kpi.positive
                    ? 'text-emerald-400 bg-emerald-500/10'
                    : 'text-rose-400 bg-rose-500/10'
                }`}
              >
                {kpi.positive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                {kpi.change}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-2 font-mono">{kpi.subtext}</p>
          </div>
        ))}
      </div>

      {/* Retention Cohort Table & Marketplace Liquidity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Retention Cohort Table */}
        <div className="lg:col-span-8 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md">
          <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Candidate & Recruiter Retention Cohorts ({timeRange.toUpperCase()})
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Percentage of active subscribers returning month-over-month.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono tabular-nums text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3">Cohort</th>
                  <th className="py-2.5 px-3">M0</th>
                  <th className="py-2.5 px-3">M+1</th>
                  <th className="py-2.5 px-3">M+2</th>
                  <th className="py-2.5 px-3">M+3</th>
                  <th className="py-2.5 px-3">M+4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {cohortData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-semibold text-white">{row.cohort}</td>
                    <td className="py-3 px-3 text-emerald-400 font-bold">{row.m1}</td>
                    <td className="py-3 px-3 text-emerald-400/90">{row.m2}</td>
                    <td className="py-3 px-3 text-emerald-400/80">{row.m3}</td>
                    <td className="py-3 px-3 text-indigo-400">{row.m4}</td>
                    <td className="py-3 px-3 text-indigo-400/80">{row.m5}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Marketplace Liquidity Gauge */}
        <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            Marketplace Liquidity Index ({timeRange.toUpperCase()})
          </h3>

          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-750 text-xs space-y-3 tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-400">Job Postings ({timeRange}):</span>
              <span className="font-mono font-bold text-white">{analyticsByRange.liquidity.postings}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Applications Dispatched:</span>
              <span className="font-mono font-bold text-white">{analyticsByRange.liquidity.dispatched}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Interview Fast-Track Rate:</span>
              <span className="font-mono font-bold text-emerald-400">{analyticsByRange.liquidity.fastTrack}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Avg. Offer Acceptance:</span>
              <span className="font-mono font-bold text-cyan-400">{analyticsByRange.liquidity.acceptance}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/20 text-xs text-slate-300">
            <span className="font-bold text-indigo-300 block mb-1">Unicorn Valuation Multiple:</span>
            {analyticsByRange.valuationNote}
          </div>
        </div>
      </div>
    </div>
  );
};
