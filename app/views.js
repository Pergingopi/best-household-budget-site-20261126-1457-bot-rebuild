// HearthLedger views: HTML for the five hash-route pages, built from the
// budget state. Every value is escaped before it goes into the page.

import { CATEGORIES, GROUPS, SCENARIOS, GUIDE_STEPS, CHECKLIST } from './data.js';
import { formatUSD, groupTotals, groupPercents, ruleTargets, bucketStatus, donutSegments, remaining, sumExpenses } from './budget.js';
import { donutSVG, ruleBarHTML } from './charts.js';

// Escape text for safe interpolation into HTML.
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// --- Shared pieces --------------------------------------------------------

function summaryCards(state) {
  const income = state.income;
  const spent = sumExpenses(state.expenses);
  const left = remaining(income, state.expenses);
  const leftClass = left < 0 ? 'negative' : 'positive';
  return `<section class="cards" aria-label="Budget summary">
  <div class="card"><span>Monthly income</span><strong id="sum-income">${formatUSD(income)}</strong></div>
  <div class="card"><span>Planned spending</span><strong id="sum-spent">${formatUSD(spent)}</strong></div>
  <div class="card"><span>Left over</span><strong id="sum-left" class="${leftClass}">${formatUSD(left)}</strong></div>
</section>`;
}

// The three 50/30/20 bars for the current state, shared by the dashboard
// and the planner so both pages always agree.
function ruleBarsHTML(state) {
  const totals = groupTotals(state.expenses);
  const percents = groupPercents(state.income, totals);
  const targets = ruleTargets(state.income);
  return Object.keys(GROUPS)
    .map((key) =>
      ruleBarHTML(key, GROUPS[key].label, percents[key], GROUPS[key].target, totals[key], targets[key], bucketStatus(percents[key], GROUPS[key].target)),
    )
    .join('\n');
}

// --- Dashboard ------------------------------------------------------------

export function dashboard(state) {
  const totals = groupTotals(state.expenses);
  return `<h1>Your household budget, at a glance</h1>
<p class="lede">HearthLedger turns take-home pay into a plan: needs, wants and savings, checked against the 50/30/20 rule. Edit the numbers in the <a href="#/planner">Planner</a> and this page follows.</p>
${summaryCards(state)}
<section class="split">
  <div>${donutSVG(donutSegments(totals))}</div>
  <div class="rule-bars"><h2>The 50/30/20 check</h2>${ruleBarsHTML(state)}</div>
</section>
<p><a class="button" href="#/planner">Open the planner</a> <a class="button secondary" href="#/save">Find ways to save more</a></p>`;
}

// --- Planner --------------------------------------------------------------

// One category row: label, tip and the money input.
function categoryRowHTML(category, amount) {
  return `<li class="cat-row">
  <label for="in-${category.id}">${escapeHtml(category.label)}</label>
  <span class="cat-tip">${escapeHtml(category.tip)}</span>
  <span class="money-input">$<input id="in-${category.id}" data-category="${category.id}" type="number" min="0" step="1" inputmode="decimal" value="${amount}" aria-label="${escapeHtml(category.label)} monthly amount"></span>
</li>`;
}

// One bucket's fieldset with all its category rows.
function categoryGroupHTML(groupKey, expenses) {
  const items = CATEGORIES.filter((c) => c.group === groupKey)
    .map((c) => categoryRowHTML(c, expenses[c.id] ?? 0))
    .join('\n');
  return `<fieldset class="cat-group"><legend>${GROUPS[groupKey].label} — target ${GROUPS[groupKey].target}%</legend><ul>${items}</ul></fieldset>`;
}

export function planner(state) {
  const rows = Object.keys(GROUPS)
    .map((group) => categoryGroupHTML(group, state.expenses))
    .join('\n');
  return `<h1>Budget planner</h1>
<p class="lede">Set your monthly take-home pay and a number for each of the 15 categories. The 50/30/20 bars and the leftover update live as you type.</p>
<label class="income-line" for="in-income">Monthly take-home pay $ <input id="in-income" type="number" min="0" step="1" inputmode="decimal" value="${state.income}"></label>
${summaryCards(state)}
<section class="planner-grid">
  <div>${rows}</div>
  <div class="rule-bars sticky"><h2>Live 50/30/20</h2><div id="live-bars">${ruleBarsHTML(state)}</div>
  <p class="hint">Bars move with every keystroke. The tick marks the 50/30/20 target; a bar past it means that bucket is over its target.</p></div>
</section>`;
}

// --- Save more ------------------------------------------------------------

// One saving scenario card with its checkbox and monthly saving.
function scenarioCardHTML(scenario) {
  return `<li class="scenario">
  <label><input type="checkbox" data-scenario="${scenario.id}" checked> <strong>${escapeHtml(scenario.title)}</strong></label>
  <p>${escapeHtml(scenario.detail)}</p>
  <p class="save-amount">Saves <strong>${formatUSD(scenario.monthly)} / month</strong> · ${formatUSD(scenario.monthly * 12)} in 12 months</p>
</li>`;
}

export function savePage(state) {
  const cards = SCENARIOS.map(scenarioCardHTML).join('\n');
  return `<h1>Save more, month by month</h1>
<p class="lede">Six realistic changes, each with a monthly saving. Tick the ones your household will actually do and watch the 12-month projection grow.</p>
<ul class="scenarios">${cards}</ul>
<h2>12-month projection</h2>
<p id="save-total" class="save-total"></p>
<table class="projection">
  <thead><tr><th>Month</th><th>Saved that month</th><th>Saved so far</th></tr></thead>
  <tbody id="projection-body"></tbody>
</table>
<p class="hint">Projection assumes the saving repeats every month and ignores interest — a plain, honest total.</p>`;
}

// --- Guide ----------------------------------------------------------------

// One step of the budgeting guide.
function guideStepHTML(step) {
  return `<section class="guide-step"><h2>${escapeHtml(step.title)}</h2><p>${escapeHtml(step.body)}</p></section>`;
}

export function guidePage() {
  const steps = GUIDE_STEPS.map(guideStepHTML).join('\n');
  return `<h1>The household budgeting guide</h1>
<p class="lede">Six steps that work for any household, in order. No jargon, no spreadsheets required.</p>
${steps}
<p><a class="button" href="#/planner">Build your plan</a></p>`;
}

// --- Checklist ------------------------------------------------------------

// One checklist job with its checkbox, ticked when done.
function checklistItemHTML(item, checked) {
  return `<li><label><input type="checkbox" data-check="${item.id}" ${checked[item.id] ? 'checked' : ''}> ${escapeHtml(item.text)}</label></li>`;
}

export function checklistPage(checked) {
  const items = CHECKLIST.map((item) => checklistItemHTML(item, checked)).join('\n');
  const done = CHECKLIST.filter((i) => checked[i.id]).length;
  return `<h1>Monthly checklist</h1>
<p class="lede">Eight small jobs that keep a budget honest. Tick them off as you go — your progress is saved in this browser and still here next visit.</p>
<p id="check-progress"><strong>${done} of ${CHECKLIST.length} done</strong></p>
<ul class="checklist">${items}</ul>
<p class="hint">Checklist progress lives only in this browser’s local storage; nothing is sent anywhere.</p>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
