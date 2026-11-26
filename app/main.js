// HearthLedger router and wiring: five hash routes, live planner updates,
// the save-more projection and a checklist that persists in localStorage.
//
//   #/           Dashboard (donut + 50/30/20 + summary)
//   #/planner    15-category planner with live 50/30/20 bars
//   #/save       Six saving scenarios + 12-month projection
//   #/guide      Budgeting guide
//   #/checklist  Monthly checklist, saved in localStorage
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { DEFAULT_INCOME, GROUPS, SCENARIOS, defaultExpenses } from './data.js';
import { parseAmount, formatUSD, groupTotals, groupPercents, ruleTargets, bucketStatus, combinedProjection } from './budget.js';
import { ruleBarHTML } from './charts.js';
import { dashboard, planner, savePage, guidePage, checklistPage, missing } from './views.js';

const BUDGET_KEY = 'hearthledger-budget-v1';
const CHECK_KEY = 'hearthledger-checklist-v1';

const app = document.getElementById('app');

// --- Persistence ----------------------------------------------------------

// Read a JSON value from localStorage; null when missing or unreadable.
function readStored(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Write a value to localStorage; failures leave the page working for this visit.
function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: the page still works for this visit.
  }
}

function restoreBudget() {
  const parsed = readStored(BUDGET_KEY);
  if (parsed && typeof parsed === 'object' && parsed.expenses) {
    return { income: parseAmount(parsed.income) || DEFAULT_INCOME, expenses: parsed.expenses };
  }
  return { income: DEFAULT_INCOME, expenses: defaultExpenses() };
}

function persistBudget(state) {
  writeStored(BUDGET_KEY, state);
}

function restoreChecklist() {
  return readStored(CHECK_KEY) || {};
}

function persistChecklist(checked) {
  writeStored(CHECK_KEY, checked);
}

const state = restoreBudget();
let checklist = restoreChecklist();

// --- Live refreshers ------------------------------------------------------

function refreshSummary() {
  const spent = Object.values(state.expenses).reduce((s, v) => s + parseAmount(v), 0);
  const left = parseAmount(state.income) - spent;
  const setText = (id, text, cls) => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = text;
      if (cls !== undefined) el.className = cls;
    }
  };
  setText('sum-income', formatUSD(state.income));
  setText('sum-spent', formatUSD(spent));
  setText('sum-left', formatUSD(left), left < 0 ? 'negative' : 'positive');
}

function refreshBars() {
  const totals = groupTotals(state.expenses);
  const percents = groupPercents(state.income, totals);
  const targets = ruleTargets(state.income);
  const host = document.getElementById('live-bars');
  if (!host) return;
  host.innerHTML = Object.keys(GROUPS)
    .map((key) =>
      ruleBarHTML(key, GROUPS[key].label, percents[key], GROUPS[key].target, totals[key], targets[key], bucketStatus(percents[key], GROUPS[key].target)),
    )
    .join('\n');
}

// The planner's two live regions, refreshed together on every keystroke.
function refreshPlanner() {
  refreshSummary();
  refreshBars();
}

function refreshProjection() {
  const selected = SCENARIOS.filter((s) => {
    const box = document.querySelector(`[data-scenario="${s.id}"]`);
    return box ? box.checked : true;
  });
  const rows = combinedProjection(selected, 12);
  const body = document.getElementById('projection-body');
  const totalEl = document.getElementById('save-total');
  if (body) {
    body.innerHTML = rows
      .map((r) => `<tr><td>${r.month}</td><td>${formatUSD(r.monthly)}</td><td>${formatUSD(r.cumulative)}</td></tr>`)
      .join('\n');
  }
  if (totalEl) {
    const monthly = rows.length ? rows[0].monthly : 0;
    const final = rows.length ? rows[rows.length - 1].cumulative : 0;
    totalEl.textContent = `Selected scenarios save ${formatUSD(monthly)} a month — ${formatUSD(final)} after 12 months.`;
  }
}

function refreshChecklistProgress() {
  const el = document.getElementById('check-progress');
  if (!el) return;
  const done = document.querySelectorAll('[data-check]:checked').length;
  const total = document.querySelectorAll('[data-check]').length;
  el.innerHTML = `<strong>${done} of ${total} done</strong>`;
}

// --- Routing --------------------------------------------------------------

// Page title per route; anything else is the not-found page.
const TITLES = {
  '#/': 'HearthLedger — Household Budget',
  '#/planner': 'Planner — HearthLedger',
  '#/save': 'Save More — HearthLedger',
  '#/guide': 'Budgeting Guide — HearthLedger',
  '#/checklist': 'Monthly Checklist — HearthLedger',
};

// Render one route's HTML into #app. Returns true when the page needs its
// projection filled in after render (the save page only).
function renderPage(hash) {
  if (hash === '#/' || hash === '') {
    app.innerHTML = dashboard(state);
  } else if (hash === '#/planner') {
    app.innerHTML = planner(state);
  } else if (hash === '#/save') {
    app.innerHTML = savePage(state);
    return true;
  } else if (hash === '#/guide') {
    app.innerHTML = guidePage();
  } else if (hash === '#/checklist') {
    app.innerHTML = checklistPage(checklist);
  } else {
    app.innerHTML = missing();
  }
  return false;
}

// Mark the current route's nav link active, and no other.
function markActiveNav(hash) {
  document.querySelectorAll('nav a').forEach((a) => {
    const href = a.getAttribute('href');
    const active = href === hash || (href === '#/' && (hash === '#/' || hash === ''));
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const needsProjection = renderPage(hash);
  if (needsProjection) refreshProjection();
  document.title = TITLES[hash] ?? 'Not found — HearthLedger';
  markActiveNav(hash);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// --- Events ---------------------------------------------------------------

app.addEventListener('input', (event) => {
  const target = event.target;
  if (target.id === 'in-income') {
    state.income = parseAmount(target.value);
    persistBudget(state);
    refreshPlanner();
    return;
  }
  const cat = target.dataset?.category;
  if (cat) {
    state.expenses[cat] = parseAmount(target.value);
    persistBudget(state);
    refreshPlanner();
  }
});

app.addEventListener('change', (event) => {
  const target = event.target;
  if (target.dataset?.scenario) {
    refreshProjection();
    return;
  }
  const check = target.dataset?.check;
  if (check) {
    checklist[check] = target.checked;
    persistChecklist(checklist);
    refreshChecklistProgress();
  }
});

window.addEventListener('hashchange', render);
render();
