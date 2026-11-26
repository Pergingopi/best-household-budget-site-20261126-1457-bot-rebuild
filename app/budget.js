// HearthLedger budget math: pure functions, no DOM, no network.
// The browser imports these through main.js; the test suite imports them
// directly with node. All money is US dollars per month.

import { CATEGORIES, GROUPS } from './data.js';

export const RULE = { needs: 50, wants: 30, savings: 20 };

// --- Parsing ---------------------------------------------------------------

// A finite positive number, or 0 for anything else (blank, junk, negative).
function positiveNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

// Strip the characters people type around money ($, commas, spaces) and read
// the number that is left.
function parseMoneyString(text) {
  return positiveNumber(Number(text.replace(/[$,\s]/g, '')));
}

// Parse a user-typed amount: blank, junk or negative input is $0.
export function parseAmount(value) {
  if (typeof value === 'number') return positiveNumber(value);
  if (typeof value !== 'string') return 0;
  return parseMoneyString(value);
}

// --- Totals ----------------------------------------------------------------

export function sumExpenses(expenses) {
  let total = 0;
  for (const c of CATEGORIES) total += parseAmount(expenses?.[c.id]);
  return total;
}

export function remaining(income, expenses) {
  return parseAmount(income) - sumExpenses(expenses);
}

// Totals per 50/30/20 bucket, keyed needs / wants / savings.
export function groupTotals(expenses) {
  const totals = { needs: 0, wants: 0, savings: 0 };
  for (const c of CATEGORIES) totals[c.group] += parseAmount(expenses?.[c.id]);
  return totals;
}

// One amount as a percentage of income (0 when income is 0).
function shareOfIncome(amount, income) {
  const inc = parseAmount(income);
  return inc > 0 ? (amount / inc) * 100 : 0;
}

// Each bucket as a percentage of income (0 when income is 0).
export function groupPercents(income, totals) {
  const out = {};
  for (const key of Object.keys(totals)) out[key] = shareOfIncome(totals[key], income);
  return out;
}

// The 50/30/20 dollar targets for a given monthly income.
export function ruleTargets(income) {
  const inc = parseAmount(income);
  return { needs: inc * 0.5, wants: inc * 0.3, savings: inc * 0.2 };
}

// How a bucket compares with its target: within 2 points is on track.
export function bucketStatus(actualPct, targetPct) {
  if (actualPct > targetPct + 2) return 'over';
  if (actualPct < targetPct - 2) return 'under';
  return 'on track';
}

// --- Formatting ------------------------------------------------------------

export function formatUSD(n) {
  const value = typeof n === 'number' && Number.isFinite(n) ? n : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

// --- Saving scenarios ------------------------------------------------------

// One saving scenario: its monthly saving.
export function monthlySaving(scenario) {
  return parseAmount(scenario?.monthly);
}

// Cumulative savings month by month: [{ month, monthly, cumulative }].
export function projection(monthly, months = 12) {
  const perMonth = parseAmount(monthly);
  const rows = [];
  for (let month = 1; month <= months; month++) {
    rows.push({ month, monthly: perMonth, cumulative: perMonth * month });
  }
  return rows;
}

// Combined projection for several selected scenarios.
export function combinedProjection(scenarios, months = 12) {
  const total = scenarios.reduce((sum, s) => sum + monthlySaving(s), 0);
  return projection(total, months);
}

// --- Donut -----------------------------------------------------------------

// Each bucket's share of the whole, in needs / wants / savings order.
function segmentShares(totals) {
  const total = totals.needs + totals.wants + totals.savings;
  return ['needs', 'wants', 'savings'].map((key) => ({
    key,
    share: total > 0 ? totals[key] / total : 0,
  }));
}

// Donut segments for the dashboard chart: percentages and angles that
// always add up to 100% / 360 degrees.
export function donutSegments(totals) {
  const shares = segmentShares(totals);
  let angle = 0;
  return shares.map((entry, i) => {
    const seg = {
      key: entry.key,
      label: GROUPS[entry.key].label,
      color: GROUPS[entry.key].color,
      value: totals[entry.key],
      percent: entry.share * 100,
      start: angle,
      end: i === shares.length - 1 ? 360 : angle + entry.share * 360,
    };
    angle += entry.share * 360;
    return seg;
  });
}
