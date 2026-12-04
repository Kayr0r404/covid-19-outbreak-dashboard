import { render, screen } from '@testing-library/react';
import BarChart from './BarChart';

test('renders a bar chart', () => {
  render(
    <BarChart
      label="Daily new cases"
      name="Daily new confirmed cases"
      data={[
        { label: '2020-02-02', value: 10 },
        { label: '2020-02-03', value: 5 },
      ]}
    />
  );

  expect(screen.getByRole('img', { name: /daily new cases bar chart/i })).toBeInTheDocument();
});

test('legend is outside the graph box', () => {
  render(<BarChart label="Daily new cases" name="Daily new confirmed cases" data={[{ label: '2020-02-02', value: 10 }]} />);
  const graph = screen.getByRole('img', { name: /daily new cases bar chart/i });
  const legend = screen.getByLabelText('Legend');
  expect(legend).toBeInTheDocument();
  expect(graph).not.toContainElement(legend);
});

test('renders an empty message when there is no data', () => {
  render(<BarChart data={[]} />);
  expect(screen.getByText(/no data available/i)).toBeInTheDocument();
});

test('ignores invalid values without crashing', () => {
  render(
    <BarChart
      data={[
        { label: '2020-02-02', value: NaN },
        { label: '2020-02-03', value: 3 },
      ]}
    />
  );
  expect(screen.getByRole('img', { name: /bar chart/i })).toBeInTheDocument();
});
