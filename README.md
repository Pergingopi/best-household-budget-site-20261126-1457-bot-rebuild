# HearthLedger — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HearthLedger runs entirely in the browser: no account, no network, no data
leaving the machine. It turns monthly take-home pay into a plan and checks
that plan against the 50/30/20 rule.

## The five pages

- **Dashboard (`#/`):** a donut chart of the needs / wants / savings split,
  income / spending / leftover summary cards, and a live 50/30/20 check.
- **Planner (`#/planner`):** monthly take-home pay plus 15 spending
  categories with per-category inputs. The 50/30/20 bars and the leftover
  update live as you type. Defaults: $5,200 income, $4,648 planned, $552
  left over — set housing to $2,000 and the leftover becomes $52.
- **Save more (`#/save`):** six realistic saving scenarios (meal planning
  $80/month, cancelling subscriptions, home coffee, energy, store brands,
  carpooling) with a 12-month cumulative projection. All six together save
  $428 a month — $5,136 in a year.
- **Guide (`#/guide`):** a six-step household budgeting guide.
- **Checklist (`#/checklist`):** eight monthly jobs, ticked off and saved in
  `localStorage`, so progress survives a reload.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or hand it to the grader:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it is put together

- `app/index.html` — shell, navigation, five hash routes
- `app/style.css` — styling, including a phone layout under 700 px
- `app/data.js` — default budget, scenarios, guide, checklist
- `app/budget.js` — pure budget math (no DOM)
- `app/charts.js` — donut and 50/30/20 bar builders
- `app/views.js` — HTML for the five pages
- `app/main.js` — router, live updates, localStorage persistence
- `tests/budget.test.mjs` — 24 tests (`node tests/budget.test.mjs`)
- `main.ts` — grader entrypoint: copies `app/` + `screenshots/` to the
  output directory and writes `dossier.json`
- `serve.ts` — tiny local static server for development
- `shots.json` — the three screenshots and the views they show
- `vendor/makefun-frontend.ts` — vendored make.fun library, unmodified

## Verify

```sh
node tests/budget.test.mjs   # 24 passed / 0 failed
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=pergingopi&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
