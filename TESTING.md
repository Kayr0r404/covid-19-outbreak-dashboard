# Testing Evidence

## Commands run

```bash
CI=true npm test -- --watchAll=false
npm run build
```

## Results

### Automated tests

- Suites: **4 passed, 4 total**
- Tests: **17 passed, 17 total**
- Snapshots: 0
- Raw output: `docs/testing-evidence/week2-tests.txt`

Covered:
- `src/App.test.js`
  - Dashboard heading renders.
  - JSON loads in browser; `fetch` called; console logs data.
  - Country selector populated (China, Italy, ...; real data has China, Italy, South Korea, United States, South Africa).
  - Cumulative line chart renders.
  - Daily-new-cases bar chart renders.
  - Latest confirmed, latest deaths, latest recoveries, current active cases cards render.
  - Active cases accurate: `14400 - 305 - 332 = 13763`.
  - Insights rendered.
- `src/LineChart.test.js`
  - Confirmed/deaths/recovered line chart; responsive; missing dates/numeric values don't crash; empty state.
- `src/BarChart.test.js`
  - Bar chart renders; invalid values don't crash; empty state.
- `src/metrics.test.js`
  - Active cases `confirmed - deaths - recovered`, clamped at 0.
  - Daily new cases from cumulative data; gap handling (`newCases / daysSincePreviousRecordedDate`); no invented missing days.
  - Invalid dates; missing/non-numeric confirmed; cumulative decreases clamped.
  - Chronological sorting; invalid dates dropped.
  - Latest metrics.
  - Real bundled dataset has required countries; South Africa first recorded case `2020-03-05`, `confirmed: 1`.

### Production build

- `npm run build`: **Compiled successfully**
- Output `build/`
- Raw output: `docs/testing-evidence/week2-build.txt`

### Calculation accuracy examples

- Consecutive daily data `10 → 15 → 18`: daily new cases `5`, `3`.
- Gap `2020-02-01 confirmed=10 → 2020-02-03 confirmed=20`: `newCases=10`, `daysSincePreviousRecordedDate=2`, `dailyNewCases=5`.
- Cumulative decrease `10 → 8`: `newCases=0`.
- Invalid/missing numeric confirmed rows are skipped.
- Active `confirmed=14400 deaths=305 recovered=332` → `13763`.
- South Africa first recorded case in bundled data: `2020-03-05`, `confirmed=1`.

### Dataset notes / ambiguity decisions

- Bundled `covid-19.json` is **sparse**. "Daily new cases" is computed without inventing missing calendar days. On gaps, bar value = `newCases / daysSincePreviousRecordedDate`; the raw `newCasesSincePreviousRecordedDate` is still available.
- **China peak**: insights show the peak **present in this bundled dataset**. The provided sparse file does not include every February daily value; no outside data is added. Highest daily-new-case interval in the bundled China series is in **February**, while highest cumulative `confirmed` in this file is `81554` on `2020-03-31`. We do not fabricate a February cumulative peak.
- **Italy rapid growth in March**: visible in cumulative line + daily-new-case bars; insights compute peak from data.
- **South Africa first case March 5**: first recorded point in bundled data is `2020-03-05`, `confirmed=1`.
- **Screenshots**: generated with headless Playwright Chromium against the production `build/`. See `docs/testing-evidence/screenshots/`. `scripts/capture-screenshots.mjs` can regenerate them.

### Responsive design

- `ResponsiveContainer`, `max-width:100%`, `auto-fit`, single-column chart grid on small screens.
- `@media (max-width: 768px)` and `@media (max-width: 480px)`.

### Notes

- `DeprecationWarning: The punycode module is deprecated` may appear from Node; it does not fail tests.
- Recharts may emit a `width(0) and height(0)` warning under jsdom because jsdom has no layout; browser rendering is responsive. It does not fail tests.
- `npm install recharts` reported existing dependency audit warnings in the tree; no `npm audit fix --force` was run.

### Screenshot evidence

Generated with:

```bash
npm install
npm run build
npx playwright install chromium   # once, downloads headless Chromium
npx serve -s build -l 3000        # in one shell
node scripts/capture-screenshots.mjs  # in another shell
```

Files in `docs/testing-evidence/screenshots/`:

- `china-desktop.png` — China, desktop
- `italy-desktop.png` — Italy, desktop
- `south-korea-desktop.png` — South Korea, desktop
- `united-states-desktop.png` — United States, desktop
- `south-africa-desktop.png` — South Africa, desktop
- `china-tablet.png` — China, tablet
- `south-africa-mobile.png` — South Africa, mobile
- `italy-mobile.png` — Italy, mobile

Playwright (`devDependency`) is used only for testing evidence; it is not part of the app runtime.

Note: this model cannot visually inspect image input in this session, so screenshots are provided as files; automated DOM assertions verify rendering.
