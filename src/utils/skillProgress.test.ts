import test from 'node:test';
import assert from 'node:assert/strict';
import { generate30DaySkillProgress, computeSkillGrowthSummary } from './skillProgress';

const SAMPLE_USER = {
  readinessScore: 84,
  completedHoursThisWeek: 11.5,
  streakDays: 14,
  verifiedSkills: {
    TypeScript: { level: 'Expert' as const, score: 94, verifiedDate: '2026-10-15' },
    React: { level: 'Expert' as const, score: 91, verifiedDate: '2026-10-12' },
    'System Design': { level: 'Advanced' as const, score: 78, verifiedDate: '2026-10-20' },
    'Node.js': { level: 'Advanced' as const, score: 85, verifiedDate: '2026-10-18' },
  },
};

test('Skill Progress Utilities', async (t) => {
  await t.test('generates exact 30-day progression anchored to current scores on the final day', () => {
    const refDate = new Date('2026-11-18T10:00:00Z');
    const series = generate30DaySkillProgress(SAMPLE_USER, 30, refDate);

    assert.equal(series.length, 30);
    const first = series[0];
    const last = series[series.length - 1];

    assert.equal(last.readinessScore, 84);
    assert.equal(last.skills.TypeScript, 94);
    assert.equal(last.skills.React, 91);
    assert.equal(last.skills['System Design'], 78);
    assert.equal(last.skills['Node.js'], 85);
    assert.ok(first.readinessScore < last.readinessScore);
  });

  await t.test('keeps all computed scores within [0, 100] and practice minutes positive', () => {
    const series = generate30DaySkillProgress(SAMPLE_USER, 30, new Date('2026-11-18T10:00:00Z'));

    for (const point of series) {
      assert.ok(point.readinessScore >= 0 && point.readinessScore <= 100);
      assert.ok(point.verifiedAverage >= 0 && point.verifiedAverage <= 100);
      assert.ok(point.practiceMinutes >= 15);
      for (const score of Object.values(point.skills)) {
        assert.ok(score >= 0 && score <= 100);
      }
    }
  });

  await t.test('computes accurate 30-day summary deltas and practice totals', () => {
    const series = generate30DaySkillProgress(SAMPLE_USER, 30, new Date('2026-11-18T10:00:00Z'));
    const summary = computeSkillGrowthSummary(series);

    assert.equal(summary.currentReadiness, 84);
    assert.equal(summary.readinessGain, summary.currentReadiness - summary.startReadiness);
    assert.ok(summary.readinessGain > 0);
    assert.equal(summary.activeDays, 30);
    assert.ok(summary.totalPracticeHours > 10);
    assert.ok(summary.topGrowingSkill !== null);
    assert.ok((summary.topGrowingSkill?.gain ?? 0) > 0);
  });

  await t.test('handles empty series safely in computeSkillGrowthSummary', () => {
    const empty = computeSkillGrowthSummary([]);
    assert.equal(empty.currentReadiness, 0);
    assert.equal(empty.readinessGain, 0);
    assert.equal(empty.topGrowingSkill, null);
  });
});
