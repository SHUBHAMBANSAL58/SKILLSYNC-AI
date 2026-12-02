import { UserProfile } from '../types/career';

export interface SkillProgressPoint {
  dayOffset: number;
  dateLabel: string;
  isoDate: string;
  readinessScore: number;
  practiceMinutes: number;
  verifiedAverage: number;
  skills: Record<string, number>;
}

export interface SkillGrowthSummary {
  startReadiness: number;
  currentReadiness: number;
  readinessGain: number;
  totalPracticeHours: number;
  activeDays: number;
  topGrowingSkill: {
    name: string;
    gain: number;
    currentScore: number;
  } | null;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Generates a deterministic 30-day (or N-day) skill development trajectory
 * anchored at the user's current verified skills and readiness score.
 */
export function generate30DaySkillProgress(
  user: Pick<UserProfile, 'readinessScore' | 'verifiedSkills' | 'completedHoursThisWeek' | 'streakDays'>,
  days = 30,
  referenceDate: Date = new Date()
): SkillProgressPoint[] {
  const safeDays = Math.max(7, Math.min(90, Math.floor(days)));
  const skillEntries = Object.entries(user.verifiedSkills || {});
  const baseReadiness = clampScore(user.readinessScore || 75);
  const weeklyHours = Math.max(2, user.completedHoursThisWeek || 8);
  const dailyBaselineMinutes = Math.round((weeklyHours * 60) / 7);

  const refMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const series: SkillProgressPoint[] = [];

  for (let i = 0; i < safeDays; i++) {
    const dayOffset = safeDays - 1 - i;
    const d = new Date(refMidnight);
    d.setDate(refMidnight.getDate() - dayOffset);

    const progressRatio = safeDays > 1 ? i / (safeDays - 1) : 1;
    // Ease-out growth curve from ~12 pts lower 30 days ago up to exact current score today
    const easedCurve = 1 - Math.pow(1 - progressRatio, 1.55);

    const daySkills: Record<string, number> = {};
    let skillSum = 0;

    skillEntries.forEach(([skillName, meta], idx) => {
      const targetScore = clampScore(meta?.score ?? baseReadiness);
      const startDelta = 8 + (idx % 4) * 3; // 8-17 pts below current 30d ago
      const wave =
        i === safeDays - 1
          ? 0
          : Math.sin((i + idx * 2) * 0.45) * 1.1;
      const computed =
        i === safeDays - 1
          ? targetScore
          : clampScore(targetScore - startDelta * (1 - easedCurve) + wave);
      daySkills[skillName] = computed;
      skillSum += computed;
    });

    const readinessStartDelta = Math.min(18, Math.max(6, Math.round((user.streakDays || 10) * 0.6 + 4)));
    const readinessWave = i === safeDays - 1 ? 0 : Math.cos(i * 0.38) * 0.9;
    const dayReadiness =
      i === safeDays - 1
        ? baseReadiness
        : clampScore(baseReadiness - readinessStartDelta * (1 - easedCurve) + readinessWave);

    const verifiedAverage =
      skillEntries.length > 0 ? clampScore(skillSum / skillEntries.length) : dayReadiness;

    // Practice velocity scales sensibly around the user's weekly cadence, with realistic weekend/drill variation
    const weekdayFactor = d.getDay() === 0 || d.getDay() === 6 ? 0.72 : 1.08;
    const streakBoost = dayOffset < (user.streakDays || 0) ? 1.15 : 0.85;
    const cadenceWave = 0.82 + 0.35 * Math.abs(Math.sin(i * 0.72 + 0.4));
    const practiceMinutes = Math.max(
      15,
      Math.round(dailyBaselineMinutes * weekdayFactor * streakBoost * cadenceWave)
    );

    const month = SHORT_MONTHS[d.getMonth()];
    const dayNum = d.getDate();
    const isoDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

    series.push({
      dayOffset,
      dateLabel: `${month} ${dayNum}`,
      isoDate,
      readinessScore: dayReadiness,
      practiceMinutes,
      verifiedAverage,
      skills: daySkills,
    });
  }

  return series;
}

export function computeSkillGrowthSummary(series: SkillProgressPoint[]): SkillGrowthSummary {
  if (series.length === 0) {
    return {
      startReadiness: 0,
      currentReadiness: 0,
      readinessGain: 0,
      totalPracticeHours: 0,
      activeDays: 0,
      topGrowingSkill: null,
    };
  }

  const first = series[0];
  const last = series[series.length - 1];
  const totalMinutes = series.reduce((sum, pt) => sum + pt.practiceMinutes, 0);
  const activeDays = series.filter((pt) => pt.practiceMinutes > 0).length;

  let topGrowingSkill: SkillGrowthSummary['topGrowingSkill'] = null;
  for (const skillName of Object.keys(last.skills)) {
    const startVal = first.skills[skillName] ?? last.skills[skillName];
    const endVal = last.skills[skillName];
    const gain = endVal - startVal;
    if (!topGrowingSkill || gain > topGrowingSkill.gain) {
      topGrowingSkill = {
        name: skillName,
        gain,
        currentScore: endVal,
      };
    }
  }

  return {
    startReadiness: first.readinessScore,
    currentReadiness: last.readinessScore,
    readinessGain: last.readinessScore - first.readinessScore,
    totalPracticeHours: Math.round((totalMinutes / 60) * 10) / 10,
    activeDays,
    topGrowingSkill,
  };
}
