// HearthLedger data: the default household budget, the saving scenarios,
// the guide and the monthly checklist. All figures are US dollars per month.
// Nothing here loads over the network.

export const DEFAULT_INCOME = 5200;

export const GROUPS = {
  needs: { label: 'Needs', target: 50, color: '#2e7d5b' },
  wants: { label: 'Wants', target: 30, color: '#d98e2b' },
  savings: { label: 'Savings & debt', target: 20, color: '#3a6ea5' },
};

// The 15 spending categories, kept as one list per 50/30/20 bucket so the
// planner can render a fieldset per bucket. They are concatenated below in
// the order the planner shows them: needs first, then wants, then savings.
// The defaults add up to $4,648 against the $5,200 default income, leaving
// $552 unspent.
const NEEDS_CATEGORIES = [
  { id: 'housing', label: 'Housing (rent / mortgage)', group: 'needs', amount: 1500, tip: 'Aim for under 30% of take-home pay.' },
  { id: 'utilities', label: 'Utilities', group: 'needs', amount: 250, tip: 'Heating, water, electricity and trash.' },
  { id: 'groceries', label: 'Groceries', group: 'needs', amount: 600, tip: 'Food cooked at home, not takeout.' },
  { id: 'transport', label: 'Transport', group: 'needs', amount: 300, tip: 'Fuel, fares, parking and upkeep.' },
  { id: 'insurance', label: 'Insurance', group: 'needs', amount: 200, tip: 'Health, home and car cover.' },
  { id: 'healthcare', label: 'Healthcare', group: 'needs', amount: 170, tip: 'Visits, prescriptions and dental.' },
  { id: 'phone', label: 'Phone & internet', group: 'needs', amount: 140, tip: 'Mobile plans and home broadband.' },
];

const WANTS_CATEGORIES = [
  { id: 'dining', label: 'Dining out', group: 'wants', amount: 200, tip: 'Restaurants, takeout and delivery.' },
  { id: 'entertainment', label: 'Entertainment', group: 'wants', amount: 140, tip: 'Films, games, concerts and outings.' },
  { id: 'subscriptions', label: 'Subscriptions', group: 'wants', amount: 48, tip: 'Streaming, apps and memberships.' },
  { id: 'clothing', label: 'Clothing', group: 'wants', amount: 100, tip: 'Clothes and shoes beyond replacements.' },
  { id: 'personal', label: 'Personal & hobbies', group: 'wants', amount: 140, tip: 'Haircuts, gym, crafts and hobbies.' },
];

const SAVINGS_CATEGORIES = [
  { id: 'emergency', label: 'Emergency fund', group: 'savings', amount: 320, tip: 'Build toward 3 to 6 months of needs.' },
  { id: 'retirement', label: 'Retirement', group: 'savings', amount: 380, tip: '401(k), IRA or pension contributions.' },
  { id: 'debt', label: 'Debt payoff', group: 'savings', amount: 160, tip: 'Extra payments above the minimum.' },
];

export const CATEGORIES = [...NEEDS_CATEGORIES, ...WANTS_CATEGORIES, ...SAVINGS_CATEGORIES];

// The default planned amount for every category, keyed by category id.
export function defaultExpenses() {
  return CATEGORIES.reduce((out, c) => {
    out[c.id] = c.amount;
    return out;
  }, {});
}

// Six ways to save more, each with a realistic monthly saving.
export const SCENARIOS = [
  { id: 'meal-plan', title: 'Plan meals & cook at home', monthly: 80, detail: 'A weekly meal plan and one batch-cook session replace three takeout dinners a month.' },
  { id: 'subscriptions', title: 'Cancel unused subscriptions', monthly: 48, detail: 'Audit every recurring charge and keep only the two services the household actually uses weekly.' },
  { id: 'coffee', title: 'Brew coffee at home', monthly: 65, detail: 'A home setup replaces the weekday cafe stop; keep one cafe visit a week as a treat.' },
  { id: 'energy', title: 'Cut energy waste', monthly: 35, detail: 'LED bulbs, a programmable thermostat and shorter showers trim the utility bill.' },
  { id: 'store-brands', title: 'Switch to store brands', monthly: 90, detail: 'Store-brand staples for pantry goods save about 15% on the grocery bill.' },
  { id: 'commute', title: 'Carpool or transit twice a week', monthly: 110, detail: 'Two shared or transit commutes a week cut fuel, tolls and parking.' },
];

// The six steps of the budgeting guide, in the order a household follows them.
export const GUIDE_STEPS = [
  { title: '1. Start with take-home pay', body: 'Use the money that actually lands in the bank after tax, not the salary on paper. That is the number every percentage below is measured against.' },
  { title: '2. Split it 50 / 30 / 20', body: 'About 50% for needs (housing, food, transport, insurance), 30% for wants (eating out, fun, subscriptions) and 20% for savings and extra debt payments. The split is a compass, not a law: expensive housing pushes needs above 50%, and that is fine as long as it is a conscious choice.' },
  { title: '3. Give every dollar a job', body: 'List all 15 categories in the Planner and set a number for each. When income minus planned spending is zero or positive, the budget balances. A negative remainder means something has to move before the month starts.' },
  { title: '4. Pay yourself first', body: 'Move the savings amount out of the spending account on payday, automatically. Money that never sits in the spending account never gets spent by accident.' },
  { title: '5. Track, then adjust', body: 'Check the real spending against the plan once a week. One category over budget is normal; move money from a wants category instead of borrowing from savings.' },
  { title: '6. Build the safety net first', body: 'Before investing, save a $1,000 starter emergency fund, then build toward 3 to 6 months of needs. Only then raise retirement contributions and extra debt payments.' },
];

// The eight jobs of the monthly checklist.
export const CHECKLIST = [
  { id: 'income', text: 'Write down this month’s take-home pay' },
  { id: 'subscriptions', text: 'List every subscription and cancel one unused' },
  { id: 'grocery-cap', text: 'Set a weekly grocery cap and stick to it' },
  { id: 'meal-plan', text: 'Plan next week’s meals before shopping' },
  { id: 'auto-save', text: 'Set up an automatic transfer to savings on payday' },
  { id: 'statements', text: 'Review last month’s bank statements for surprises' },
  { id: 'debt-minimum', text: 'Check every debt is at least on its minimum payment' },
  { id: 'monthly-review', text: 'Book 20 minutes for the monthly budget review' },
];
