import { render, screen, waitFor, within } from '@testing-library/react';
import App from './App';

const mockData = {
  source: 'COVID-19 Data Repository by Johns Hopkins CSSE',
  period: '2020-02-01 to2020-03-31',
  countries: [
    {
      country: 'China',
      code: 'CN',
      data: [
        { date: '2020-02-01', confirmed: 14380, deaths: 304, recovered: 331 },
        { date: '2020-02-02', confirmed: 14400, deaths: 305, recovered: 332 },
      ],
    },
    {
      country: 'Italy',
      code: 'IT',
      data: [{ date: '2020-02-20', confirmed: 3, deaths: 0, recovered: 0 }],
    },
  ],
};

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve(mockData),
    })
  );
  // Keep test output clean; assertions don't depend on console output.
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders the dashboard heading', async () => {
  render(<App />);
  expect(screen.getByText(/COVID-19 Outbreak Dashboard/i)).toBeInTheDocument();
  // Flush the async data-loading effect so updates are wrapped in act().
  await screen.findByRole('option', { name: 'China' });
});

test('loads JSON, populates selector, renders charts + all metric cards', async () => {
  render(<App />);

  // Core feature 1: country selector populated from loaded JSON.
  const selector = await screen.findByLabelText(/country/i);
  await waitFor(() => expect(selector.options.length).toBe(mockData.countries.length));
  expect(screen.getByRole('option', { name: 'China' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Italy' })).toBeInTheDocument();
  expect(screen.queryByRole('option', { name: 'South Korea' })).not.toBeInTheDocument(); // only in real data, not mock

  // Week 1: JSON loads in browser; console logs show data.
  expect(global.fetch).toHaveBeenCalled();
  expect(console.log).toHaveBeenCalledWith(
    'COVID-19 JSON loaded in browser:',
    mockData
  );

  // Core feature 3: line chart renders; confirmed/deaths/recovered over time.
  expect(await screen.findByRole('img', { name: /cumulative trends for China line chart/i })).toBeInTheDocument();
  expect(screen.getByText(/Cumulative trends — China/i)).toBeInTheDocument();

  // Core feature 4: daily new cases bar chart renders.
  expect(screen.getByRole('img', { name: /daily new confirmed cases for China bar chart/i })).toBeInTheDocument();
  expect(screen.getByText(/Daily new cases — China/i)).toBeInTheDocument();

  // Core feature 2: latest confirmed, latest deaths, latest recoveries, current active.
  const confirmedCard = screen.getByTestId('metric-card-confirmed');
  const deathsCard = screen.getByTestId('metric-card-deaths');
  const recoveredCard = screen.getByTestId('metric-card-recovered');
  const activeCard = screen.getByTestId('metric-card-active');

  expect(within(confirmedCard).getByText('Latest confirmed cases')).toBeInTheDocument();
  expect(within(deathsCard).getByText('Latest deaths')).toBeInTheDocument();
  expect(within(recoveredCard).getByText('Latest recoveries')).toBeInTheDocument();
  expect(within(activeCard).getByText('Current active cases')).toBeInTheDocument();

  // Latest China point: confirmed 14400, deaths 305, recovered 332.
  expect(within(confirmedCard).getByText('14,400')).toBeInTheDocument();
  expect(within(deathsCard).getByText('305')).toBeInTheDocument();
  expect(within(recoveredCard).getByText('332')).toBeInTheDocument();
  expect(within(activeCard).getByText('13,763')).toBeInTheDocument(); // 14400 - 305 - 332

  // Thoughtful insights are rendered from data.
  expect(screen.getByRole('region', { name: /data insights/i })).toBeInTheDocument();
});
