// HearthLedger budget tests: 24 checks over the pure budget math in
// app/budget.js and the data in app/data.js. Run with:
//   node tests/budget.test.mjs

import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, SCENARIOS, DEFAULT_INCOME, defaultExpenses } from '../app/data.js';
import {
  parseAmount,
  sumExpenses,
  remaining,
  groupTotals,
  groupPercents,
  ruleTargets,
  bucketStatus,
  formatUSD,
  monthlySaving,
  projection,
  combinedProjection,
  donutSegments,
} from '../app/budget.js';

const expenses = defaultExpenses();

test('15 categories in the planner', () => {
  assert.equal(CATEGORIES.length, 15);
});

test('default expenses add up to $4,648', () => {
  assert.equal(sumExpenses(expenses), 4648);
});

test('default income is $5,200', () => {
  assert.equal(DEFAULT_INCOME, 5200);
});

test('default leftover is $552', () => {
  assert.equal(remaining(DEFAULT_INCOME, expenses), 552);
});

test('housing at $2,000 leaves $52', () => {
  const changed = { ...expenses, housing: 2000 };
  assert.equal(remaining(DEFAULT_INCOME, changed), 52);
});

test('overspending gives a negative leftover', () => {
  const changed = { ...expenses, housing: 6000 };
  assert.equal(remaining(DEFAULT_INCOME, changed), -3948);
});

test('empty expenses sum to zero', () => {
  assert.equal(sumExpenses({}), 0);
});

test('needs total is $3,160', () => {
  assert.equal(groupTotals(expenses).needs, 3160);
});

test('wants total is $628', () => {
  assert.equal(groupTotals(expenses).wants, 628);
});

test('savings total is $860', () => {
  assert.equal(groupTotals(expenses).savings, 860);
});

test('50/30/20 targets for $5,200 income', () => {
  assert.deepEqual(ruleTargets(5200), { needs: 2600, wants: 1560, savings: 1040 });
});

test('needs share of income is about 60.8%', () => {
  const pct = groupPercents(5200, groupTotals(expenses)).needs;
  assert.ok(Math.abs(pct - 60.77) < 0.01, `got ${pct}`);
});

test('zero income gives zero percents, not NaN', () => {
  assert.deepEqual(groupPercents(0, groupTotals(expenses)), { needs: 0, wants: 0, savings: 0 });
});

test('bucket over target reports over', () => {
  assert.equal(bucketStatus(63, 50), 'over');
});

test('bucket under target reports under', () => {
  assert.equal(bucketStatus(12, 30), 'under');
});

test('bucket within 2 points of target is on track', () => {
  assert.equal(bucketStatus(51, 50), 'on track');
  assert.equal(bucketStatus(50, 50), 'on track');
});

test('parseAmount handles money strings and junk', () => {
  assert.equal(parseAmount('1,200'), 1200);
  assert.equal(parseAmount('$52'), 52);
  assert.equal(parseAmount(''), 0);
  assert.equal(parseAmount('abc'), 0);
  assert.equal(parseAmount(-40), 0);
  assert.equal(parseAmount(2000), 2000);
});

test('formatUSD formats whole and fractional dollars', () => {
  assert.equal(formatUSD(52), '$52');
  assert.equal(formatUSD(1234.5), '$1,234.5');
  assert.equal(formatUSD(0), '$0');
});

test('meal-plan scenario saves $80 a month', () => {
  const mealPlan = SCENARIOS.find((s) => s.id === 'meal-plan');
  assert.equal(monthlySaving(mealPlan), 80);
});

test('six saving scenarios exist', () => {
  assert.equal(SCENARIOS.length, 6);
});

test('12-month projection for $80 a month ends at $960', () => {
  const rows = projection(80, 12);
  assert.equal(rows.length, 12);
  assert.equal(rows[0].cumulative, 80);
  assert.equal(rows[11].cumulative, 960);
});

test('combined projection adds all six scenarios', () => {
  const rows = combinedProjection(SCENARIOS, 12);
  assert.equal(rows[0].monthly, 428);
  assert.equal(rows[11].cumulative, 5136);
});

test('donut percents add up to 100', () => {
  const segs = donutSegments(groupTotals(expenses));
  const sum = segs.reduce((s, g) => s + g.percent, 0);
  assert.ok(Math.abs(sum - 100) < 0.0001, `got ${sum}`);
});

test('donut angles end at 360 and follow the order', () => {
  const segs = donutSegments(groupTotals(expenses));
  assert.equal(segs[0].start, 0);
  assert.equal(segs[2].end, 360);
  assert.ok(segs[1].start > 0 && segs[1].start < segs[1].end);
});
