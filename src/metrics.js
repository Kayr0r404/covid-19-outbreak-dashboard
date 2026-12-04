// Helpers for COVID-19 metrics.
export const METRIC_KEYS = ['confirmed', 'deaths', 'recovered'];

export const METRIC_LABELS = {
  confirmed: 'Confirmed',
  deaths: 'Deaths',
  recovered: 'Recovered',
};

const DAY_MS = 24 * 60 * 60 * 1000;

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function hasFiniteNumber(value) {
  return (
    value !== null &&
    value !== undefined &&
    value !== '' &&
    Number.isFinite(Number(value))
  );
}

export function isValidDate(value) {
  if (!value) return false;
  const time = new Date(value).getTime();
  return Number.isFinite(time);
}

export function sortByDate(data = []) {
  return [...data]
    .filter((point) => isValidDate(point?.date))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

export function getLatest(data = []) {
  const sorted = sortByDate(data);
  return sorted.length > 0 ? sorted[sorted.length - 1] : null;
}

export function sumMetric(data = [], key) {
  return data.reduce((total, point) => total + toNumber(point[key]), 0);
}

export function getCountryTotals(country) {
  const data = country?.data ?? [];
  return METRIC_KEYS.reduce((totals, key) => {
    totals[key] = sumMetric(data, key);
    return totals;
  }, { confirmed: 0, deaths: 0, recovered: 0 });
}


export function getActiveCases(point) {
  if (!point) return 0;
  return Math.max(
    0,
    toNumber(point.confirmed) - toNumber(point.deaths) - toNumber(point.recovered)
  );
}

// Latest key metrics for the selected country.
export function getLatestMetrics(country) {
  const latest = getLatest(country?.data);
  return {
    latest,
    latestDate: latest?.date ?? null,
    confirmed: toNumber(latest?.confirmed),
    deaths: toNumber(latest?.deaths),
    recovered: toNumber(latest?.recovered),
    active: getActiveCases(latest),
  };
}

export function daysBetween(start, end) {
  if (!isValidDate(start) || !isValidDate(end)) return null;
  const diff = (new Date(end).getTime() - new Date(start).getTime()) / DAY_MS;
  return Math.max(1, Math.round(diff));
}

// Daily new confirmed cases calculated from cumulative confirmed data.
//
// The bundled dataset has sparse snapshots, not guaranteed daily rows. We do not
// invent missing days. For each consecutive recorded point we calculate:
//   newCases = max(0, confirmed[t] - confirmed[t-1])
//   daysSincePreviousRecordedDate = calendar days between recorded points
//   dailyNewCases = newCases / daysSincePreviousRecordedDate
//
// If data is already daily and complete, dailyNewCases == newCases.
// The first recorded point has no previous value, so it produces no bar.
// Invalid dates are skipped; missing/non-numeric confirmed values are treated as
// no increase; cumulative decreases are clamped to 0.
export function getDailyNewCases(data = []) {
  const sorted = sortByDate(data).filter((point) => hasFiniteNumber(point.confirmed));

  const result = [];
  for (let i = 1; i < sorted.length; i += 1) {
    const previous = sorted[i - 1];
    const current = sorted[i];
    const previousConfirmed = toNumber(previous.confirmed);
    const currentConfirmed = toNumber(current.confirmed);
    const newCases = Math.max(0, currentConfirmed - previousConfirmed);
    const days = daysBetween(previous.date, current.date) ?? 1;

    result.push({
      date: current.date,
      previousDate: previous.date,
      previousConfirmed,
      currentConfirmed,
      newCases,
      daysSincePreviousRecordedDate: days,
      dailyNewCases: newCases / days,
    });
  }
  return result;
}

export function getPeak(data = [], key) {
  const sorted = sortByDate(data).filter((point) => Number.isFinite(Number(point[key])));
  if (sorted.length === 0) return null;
  return sorted.reduce((peak, point) =>
    toNumber(point[key]) > toNumber(peak[key]) ? point : peak
  );
}

export function getPeakDailyNewCases(data = []) {
  const daily = getDailyNewCases(data);
  if (daily.length === 0) return null;
  return daily.reduce((peak, point) => (point.dailyNewCases > peak.dailyNewCases ? point : peak));
}

export function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number).toLocaleString() : '0';
}

export function formatDecimal(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '0';
  return number.toLocaleString(undefined, { maximumFractionDigits: 1 });
}
