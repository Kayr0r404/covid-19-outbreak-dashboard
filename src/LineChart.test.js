import { render, screen } from '@testing-library/react';
import LineChart from './LineChart';

test('renders a responsive line chart with confirmed, deaths, recovered trends', () => {
  render(
    <LineChart
      label="COVID-19 trends"
      data={[
        { date: '2020-02-02', confirmed: 20, deaths: 1, recovered: 0 },
        { date: '2020-02-01', confirmed: 10, deaths: 0, recovered: 0 },
      ]}
    />
  );

  expect(screen.getByRole('img', { name: /COVID-19 trends line chart/i })).toBeInTheDocument();
});

test('legend is outside the graph box', () => {
  render(<LineChart label="COVID-19 trends" data={[{ date: '2020-02-01', confirmed: 10, deaths: 0, recovered: 0 }]} />);
  const graph = screen.getByRole('img', { name: /COVID-19 trends line chart/i });
  const legend = screen.getByLabelText('Legend');
  expect(legend).toBeInTheDocument();
  expect(graph).not.toContainElement(legend);
});

test('renders an empty message when there is no data', () => {
  render(<LineChart data={[]} />);
  expect(screen.getByText(/no data available/i)).toBeInTheDocument();
});

test('does not crash on missing dates or missing numeric values', () => {
  render(
    <LineChart
      data={[
        { date: '2020-02-01', confirmed: 10 },
        { date: null, confirmed: 999 },
        { date: 'not-a-date', confirmed: 999 },
        { date: '2020-02-03', confirmed: null, deaths: 'x', recovered: 1 },
      ]}
    />
  );
  expect(screen.getByRole('img', { name: /line chart/i })).toBeInTheDocument();
});
