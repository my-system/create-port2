import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProductionDispatchText,
  computeBriefReadiness,
  formatLiveSmpte,
  formatSlateDate,
  formatStudioTimezone,
  resolveProductionPlan,
} from '../src/utils/productionSlate';

test('resolveProductionPlan adapts slate spec, duration, and deliverables across project type, budget, and pace', () => {
  const editorialStandard = resolveProductionPlan(0, 1, 1);
  assert.equal(editorialStandard.slateCode, '35A · EDITORIAL WEB');
  assert.equal(editorialStandard.deliverableCount, 4);
  assert.deepEqual(editorialStandard.durationWeeks, [2, 3]);
  assert.equal(
    editorialStandard.phases.reduce((sum, p) => sum + p.percent, 0),
    100,
  );

  const biEnterpriseExpress = resolveProductionPlan(2, 2, 0);
  assert.equal(biEnterpriseExpress.slateCode, 'ST8 · B.STAT BI');
  assert.equal(biEnterpriseExpress.deliverableCount, 5);
  assert.ok(biEnterpriseExpress.durationWeeks[0] >= 1);
  assert.ok(biEnterpriseExpress.durationWeeks[1] > biEnterpriseExpress.durationWeeks[0]);

  const designRelaxed = resolveProductionPlan(3, 0, 2);
  assert.equal(designRelaxed.slateCode, '50C · DESIGN SYSTEM');
  assert.equal(designRelaxed.deliverableCount, 3);
  assert.ok(designRelaxed.durationWeeks[1] >= 3);
});

test('computeBriefReadiness validates required fields and scales exposure meter cleanly', () => {
  const empty = computeBriefReadiness({ name: '', email: '', brief: '' });
  assert.equal(empty.ready, false);
  assert.equal(empty.percent, 0);

  const invalidEmail = computeBriefReadiness({
    name: 'Elena Rostova',
    email: 'not-an-email',
    brief: 'Need a bespoke 3D product configurator.',
  });
  assert.equal(invalidEmail.validName, true);
  assert.equal(invalidEmail.validEmail, false);
  assert.equal(invalidEmail.ready, false);
  assert.ok(invalidEmail.percent > 0 && invalidEmail.percent <= 85);

  const complete = computeBriefReadiness({
    name: 'Elena Rostova',
    email: 'elena@studio.io',
    brief: 'Looking to ship a 60fps flagship site with B.Stat telemetry.',
  });
  assert.equal(complete.ready, true);
  assert.equal(complete.percent, 100);
});

test('formatLiveSmpte formats 24fps timecodes with zero-padded fields', () => {
  const sample = new Date(2026, 10, 28, 9, 5, 42, 500);
  assert.equal(formatLiveSmpte(sample, 24), '09:05:42:12');

  const startOfSec = new Date(2026, 10, 28, 0, 0, 0, 0);
  assert.equal(formatLiveSmpte(startOfSec, 24), '00:00:00:00');
});

test('formatStudioTimezone computes Palu WITA (UTC+8) clock and studio window deterministically', () => {
  // 2026-11-28T06:30:00Z -> 14:30 WITA (inside studio hours 09:00-21:00)
  const daytime = formatStudioTimezone(new Date(Date.UTC(2026, 10, 28, 6, 30, 0)));
  assert.equal(daytime.witaTime, '14:30');
  assert.equal(daytime.isStudioHours, true);
  assert.equal(daytime.offsetLabel, 'WITA · UTC+8');

  // 2026-11-28T16:15:00Z -> 00:15 WITA (after hours)
  const lateNight = formatStudioTimezone(new Date(Date.UTC(2026, 10, 28, 16, 15, 0)));
  assert.equal(lateNight.witaTime, '00:15');
  assert.equal(lateNight.isStudioHours, false);

  assert.equal(formatSlateDate(new Date(2026, 10, 29)), '2026.11.29');
});

test('buildProductionDispatchText includes take number, locked timecode, scope, and brief', () => {
  const output = buildProductionDispatchText({
    takeNumber: 2,
    dateFormatted: '2026.11.28',
    smpteLocked: '14:22:10:18',
    name: 'Raka Pratama',
    email: 'raka@studio.id',
    projectTypeLabel: 'Data / BI Dashboard',
    budgetLabel: '$1,500+',
    paceLabel: 'Express',
    durationLabel: '3–5 Weeks',
    slateCode: 'ST8 · B.STAT BI',
    brief: 'Need an anomaly detection BI suite for healthcare claims.',
  });

  assert.match(output, /PRODUCTION SLATE — TAKE 02 \(2026\.11\.28\)/);
  assert.match(output, /Timecode Lock: 14:22:10:18/);
  assert.match(output, /Reel Spec: ST8 · B\.STAT BI/);
  assert.match(output, /Schedule Pace: Express \(3–5 Weeks\)/);
  assert.match(output, /Need an anomaly detection BI suite/);
});
