import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

const mockData = {
  source: 'COVID-19 Data Repository by Johns Hopkins CSSE',
  period: '2020-02-01 to2020-03-31',
  countries: [
    {
      country: 'China',
      code: 'CN',
      data: [{ date: '2020-02-01', confirmed: 14380, deaths: 304, recovered: 331 }],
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

test('loads JSON in browser, populates country selector, and renders a line chart', async () => {
  render(<App />);

  // Country selector is populated from the loaded JSON.
  const selector = await screen.findByLabelText(/country/i);
  await waitFor(() => expect(selector.options.length).toBe(mockData.countries.length));
  expect(screen.getByRole('option', { name: 'China' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Italy' })).toBeInTheDocument();

  // Data was fetched and logged to the console.
  expect(global.fetch).toHaveBeenCalled();
  expect(console.log).toHaveBeenCalledWith(
    'COVID-19 JSON loaded in browser:',
    mockData
  );

  // Line chart renders confirmed cases for at least one country.
  expect(await screen.findByRole('img', { name: /confirmed cases line chart/i })).toBeInTheDocument();
  expect(screen.getByText(/Confirmed cases — China/i)).toBeInTheDocument();
});
