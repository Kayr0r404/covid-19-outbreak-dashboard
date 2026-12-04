# COVID-19 Early Outbreak Dashboard (February–March 2020)

React app created with [Create React App](https://github.com/facebook/create-react-app).

A clean, functional dashboard for a public health research group to understand the early COVID-19 outbreak phase. It loads `covid-19.json`, lets you select a country, and shows key metrics plus interactive charts. No login.

## Run / start the project

**Prerequisites:** [Node.js](https://nodejs.org/) (LTS) and npm.

```bash
# install dependencies
npm install

# start the app in development mode
npm start
```

Open [http://localhost:3000](http://localhost:3000). The page reloads when you make changes.

If port `3000` is busy:

```bash
PORT=3001 npm start
```

## Build

```bash
npm run build
```

Creates an optimized production build in `build/`. Serve it with any static server, e.g. `npx serve -s build`.

## Countries

The selector is populated from `countries` in the JSON. The bundled dataset includes **China, Italy, South Korea, United States, South Africa**. Selecting a country updates **all** metric cards, both charts, and insights.

## Key metrics (selected country)

Metric cards use the **latest valid recorded point** after sorting chronologically:

- **Latest confirmed cases** — `confirmed`
- **Latest deaths** — `deaths`
- **Latest recoveries** — `recovered`
- **Current active cases** — `max(0, confirmed − deaths − recovered)`

Missing/non-numeric values are treated as `0` for totals, and invalid dates are not used for ordering. If a country has no data, cards render `0`, not an error.

## Charts

### Cumulative trends — line chart

One responsive line chart shows, over time for the selected country:

- **Confirmed cases (cumulative)** — `confirmed`
- **Deaths (cumulative)** — `deaths`
- **Recoveries (cumulative)** — `recovered`

Points are sorted by `date`. Missing numeric values become gaps (`connectNulls={false}`); invalid dates are skipped. **Missing dates are not invented.**

### Daily new cases — bar chart

A responsive bar chart shows **new confirmed cases per day**, calculated from **cumulative** `confirmed` data.

For consecutive valid recorded points `t-1` and `t`:

```text
newCases                     = max(0, confirmed[t] - confirmed[t-1])
daysSincePreviousRecordedDate = calendar days between t-1.date and t.date   (min 1)
dailyNewCases                = newCases / daysSincePreviousRecordedDate
```

- If the source data is already **daily and complete**, `dailyNewCases == newCases`.
- The bundled `covid-19.json` is **sparse** (not every calendar day). We do **not** invent data for missing days. The bar is an **average daily new cases over the gap** between recorded points; `newCases`, `previousDate`, and `daysSincePreviousRecordedDate` are also computed for inspection/tooltips.
- The **first recorded point** has no previous value → no bar.
- Invalid dates and rows with missing/non-numeric `confirmed` are skipped.
- A cumulative decrease is clamped to `newCases = 0`.
- No negative daily new cases.

### Chart library

Uses **[Recharts](https://recharts.org/)** (`recharts`), a React-friendly SVG charting library. Chosen because it is React-native, responsive (`ResponsiveContainer`), supports multiple line series + bars, and has no separate canvas rendering or global setup. The project still loads data itself and performs calculations in `src/metrics.js`; Recharts only renders.

## Insights

`src/Insights.js` renders data-derived, non-hard-coded insights for the selected country, e.g. peak cumulative confirmed in this dataset, highest daily new confirmed, peak cumulative deaths, and first recorded date. It does not claim facts not present in the data.

## Data

- **Source file:** `data/covid-19.json`
- **Browser copy served by Create React App:** `public/data/covid-19.json`, fetched at `/data/covid-19.json`.
- Keep both files in sync when editing data.
- Shape:

```json
{
  "source": "COVID-19 Data Repository by Johns Hopkins CSSE",
  "period": "2020-02-01 to2020-03-31",
  "countries": [
    {
      "country": "China",
      "code": "CN",
      "data": [
        { "date": "2020-02-01", "confirmed": 14380, "deaths": 304, "recovered": 331 }
      ]
    }
  ]
}
```

## Responsive design

- `ResponsiveContainer` charts + `max-width:100%`.
- `auto-fit` metric/chart grids; charts collapse to one column on small screens.
- `@media (max-width: 768px)` and `@media (max-width: 480px)`.
- Works on desktop and tablet; no horizontal layout requirement.

## Testing

```bash
# run tests once (CI mode)
CI=true npm test -- --watchAll=false

# watch mode
npm test
```

Jest + React Testing Library + jest-dom (Create React App). Tests cover data loading, selector, all metric cards, both charts, active cases, daily-new-case calculations, missing dates/values, real bundled data, and non-crashing rendering.

**Testing evidence:** `TESTING.md`, `docs/testing-evidence/`.
