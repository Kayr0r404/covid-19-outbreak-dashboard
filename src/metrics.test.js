import {
  getActiveCases,
  getDailyNewCases,
  getLatestMetrics,
  sortByDate,
} from './metrics';
import covidData from '../public/data/covid-19.json';

test('active cases = confirmed - deaths - recovered, clamped at 0', () => {
  expect(getActiveCases({ confirmed: 100, deaths: 10, recovered: 20 })).toBe(70);
  expect(getActiveCases({ confirmed: 10, deaths: 10, recovered: 10 })).toBe(0);
  expect(getActiveCases({ confirmed: 5, deaths: 10, recovered: 10 })).toBe(0);
  expect(getActiveCases(null)).toBe(0);
});

test('daily new cases from cumulative data', () => {
  const daily = getDailyNewCases([
    { date: '2020-02-01', confirmed: 10 },
    { date: '2020-02-02', confirmed: 15 },
    { date: '2020-02-03', confirmed: 18 },
  ]);

  expect(daily).toEqual([
    expect.objectContaining({ date: '2020-02-02', newCases: 5, daysSincePreviousRecordedDate: 1, dailyNewCases: 5 }),
    expect.objectContaining({ date: '2020-02-03', newCases: 3, daysSincePreviousRecordedDate: 1, dailyNewCases: 3 }),
  ]);
});

test('daily new cases on a gap average over calendar days and do not invent missing days', () => {
  const daily = getDailyNewCases([
    { date: '2020-02-01', confirmed: 10 },
    { date: '2020-02-03', confirmed: 20 },
  ]);

  expect(daily).toHaveLength(1);
  expect(daily[0]).toEqual(
    expect.objectContaining({
      date: '2020-02-03',
      newCases: 10,
      daysSincePreviousRecordedDate: 2,
      dailyNewCases: 5,
    })
  );
});

test('missing dates, invalid numbers, and cumulative decreases are handled gracefully', () => {
  const daily = getDailyNewCases([
    { date: '2020-02-01', confirmed: 10 },
    { date: null, confirmed: 999 },
    { date: 'not-a-date', confirmed: 999 },
    { date: '2020-02-02', confirmed: null },
    { date: '2020-02-03', confirmed: 8 },
    { date: '2020-02-04', confirmed: 12 },
  ]);

  // Invalid rows skipped; missing confirmed treated as no increase; decrease clamped to 0.
  expect(daily.every((d) => Number.isFinite(d.dailyNewCases))).toBe(true);
  expect(daily.find((d) => d.date === '2020-02-03')?.newCases).toBe(0);
  expect(daily.find((d) => d.date === '2020-02-04')?.newCases).toBe(4);
});

test('sortByDate drops invalid dates and sorts chronologically', () => {
  const sorted = sortByDate([
    { date: '2020-03-01', confirmed: 1 },
    { date: 'bad', confirmed: 1 },
    { date: '2020-02-01', confirmed: 1 },
  ]);
  expect(sorted.map((d) => d.date)).toEqual(['2020-02-01', '2020-03-01']);
});

test('latest metrics for selected country', () => {
  const country = {
    country: 'China',
    data: [
      { date: '2020-02-01', confirmed: 14380, deaths: 304, recovered: 331 },
      { date: '2020-02-02', confirmed: 14400, deaths: 305, recovered: 332 },
    ],
  };
  expect(getLatestMetrics(country)).toEqual(
    expect.objectContaining({
      latestDate: '2020-02-02',
      confirmed: 14400,
      deaths: 305,
      recovered: 332,
      active: 13763,
    })
  );
});

test('real bundled dataset has expected countries and South Africa first recorded case', () => {
  const names = covidData.countries.map((c) => c.country);
  expect(names).toEqual(
    expect.arrayContaining(['China', 'Italy', 'South Korea', 'United States', 'South Africa'])
  );

  const southAfrica = covidData.countries.find((c) => c.country === 'South Africa');
  expect(southAfrica.data[0]).toEqual(
    expect.objectContaining({ date: '2020-03-05', confirmed: 1 })
  );
});
